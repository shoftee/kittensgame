import * as React from "react";

import { BuildingBtnController } from "./BuildingBtnController";
import WButtonLabel from "./WButtonLabel";

import { ButtonTooltipController } from "../tooltips/ButtonTooltipController";
import { BuildingStackableTooltipController } from "../tooltips/BuildingStackableTooltipController";

export abstract class BuildingStackableBtnController<
  M extends BuildingBtnModel = BuildingBtnModel,
  Meta extends MetadataSource = MetadataSource,
> extends BuildingBtnController<M, Meta> {
  protected createTooltipController(): ButtonTooltipController {
    return new BuildingStackableTooltipController();
  }

  initModel(options: ButtonOptions): M {
    const model = super.initModel(options);
    model.almostLimited =
      this.game.fulfillment.get(`bld:${model.metadata?.name}` as FulfillmentKey)
        ?.almostLimited ?? false;
    return model;
  }

  fetchModel(options: ButtonOptions): M {
    const model = super.fetchModel(options);
    if (!model.togglable) {
      return model;
    }
    model.offLinks = [
      { id: "off1", title: "-", handler: () => this.off(model) },
      {
        id: "off25",
        title: "-25",
        handler: () => this.off(model, 25),
      },
      {
        id: "offAll",
        title: "-" + $I("btn.all.minor"),
        handler: () => this.offAll(model),
      },
    ];
    model.addLinks = [
      {
        id: "add1",
        title: "+",
        cssClass:
          model.metadata.on < model.metadata.val ? "enabled" : undefined,
        handler: () => this.on(model),
      },
      {
        id: "add25",
        title: "+25",
        handler: () => this.on(model, 25),
      },
      {
        id: "add",
        title: "+" + $I("btn.all.minor"),
        handler: () => this.onAll(model),
      },
    ];
    return model;
  }

  getLabel(model: M): string | undefined {
    return model.metadata.label;
  }

  getName(model: M): React.ReactNode {
    const meta = model.metadata;

    const label = <WButtonLabel text={this.getLabel(model)} />;

    let amtClass = "amt";
    if (meta.val >= 10000) {
      amtClass = "amt small";
    }

    if (!meta.val) {
      return label;
    } else if (meta.noStackable) {
      return (
        <>
          {label}
          <div>{$I("btn.complete")}</div>
        </>
      );
    } else if (meta.togglableOnOff) {
      return (
        <>
          {label}
          <div className="amt">({meta.val})</div>
        </>
      );
    } else if (meta.togglable && meta.on != meta.val) {
      //do not display redundand 1000/1000 to save real estate
      return (
        <>
          {label}
          <div className={amtClass}>
            ({meta.on}/{meta.val})
          </div>
        </>
      );
    } else {
      return (
        <>
          {label}
          <div className="amt">({meta.on})</div>
        </>
      );
    }
  }

  getPrices(model: M): ResourcePrice[] {
    const meta = model.metadata;
    const ratio = meta.priceRatio || 1;
    const prices = [];
    const pricesDiscount = this.game.getLimitedDR(
      this.game.getEffect(meta.name + "CostReduction"),
      1,
    );
    const priceModifier = 1 - pricesDiscount;

    if (meta.priceRules) {
      for (let i = 0; i < meta.prices.length; i++) {
        let resPriceDiscount = this.game.getEffect(
          meta.prices[i].name + "CostReduction",
        );
        resPriceDiscount = this.game.getLimitedDR(resPriceDiscount, 1);
        const resPriceModifier = 1 - resPriceDiscount;
        const resourcePriceRatio = meta.prices[i].priceRatio || ratio;
        prices.push({
          val:
            meta.prices[i].val *
            Math.pow(resourcePriceRatio, meta.val) *
            resPriceModifier *
            priceModifier,
          name: meta.prices[i].name,
        });
      }
      return prices;
    }
    for (let i = 0; i < meta.prices.length; i++) {
      let resPriceDiscount = this.game.getEffect(
        meta.prices[i].name + "CostReduction",
      );
      resPriceDiscount = this.game.getLimitedDR(resPriceDiscount, 1);
      const resPriceModifier = 1 - resPriceDiscount;
      prices.push({
        val:
          meta.prices[i].val *
          Math.pow(ratio, meta.val) *
          resPriceModifier *
          priceModifier,
        name: meta.prices[i].name,
      });
    }
    return prices;
  }

  protected updateEnabled(model: M): void {
    super.updateEnabled(model);
    const meta = model.metadata;
    // Beginning with exceptions
    if (typeof meta.limitBuild == "number" && meta.limitBuild <= meta.val) {
      model.enabled = false;
    } else if (!meta.on || (meta.on && !meta.noStackable)) {
      // do nothing
    } else if (meta.on && meta.noStackable) {
      model.enabled = false;
    }
  }

  /**
   * @returns BuyResultOperation
   *
   * where BuyResultOperation is {
   * 	itemBought: boolean
   *  reason: string
   *  def?: Thenable<BuyResultOperation>
   * }
   *
   * buyItem will return {reason: "require-confirmation"} and a deferred object that will be resolved when user confirms the choice
   * def objects can chain
   */
  buyItem(model: M, event?: Event, buyType?: string): BuyItemResult {
    if (this.game.isReadOnly()) {
      return {
        itemBought: false,
        reason: "read-only",
      };
    }
    if (event && (event as MouseEvent).shiftKey) {
      buyType = "all";
    }

    const isInDevMode = this.game.devMode;
    if (!this.hasResources(model) && !isInDevMode) {
      return {
        itemBought: false,
        reason: "cannot-afford",
      };
    }
    if (!model.enabled && !isInDevMode) {
      //Give a more detailed reason of why we can't buy it at this time:
      let whyArentWeEnabled: BuyItemReason = "not-enabled"; //(default reason--unspecified)
      const meta = model.metadata;
      if (typeof meta.limitBuild == "number" && meta.limitBuild <= meta.val) {
        whyArentWeEnabled = "already-bought";
      } else if (meta.on && meta.noStackable) {
        whyArentWeEnabled = "already-bought";
      }
      return {
        itemBought: false,
        reason: whyArentWeEnabled,
      };
    }
    //Else, we meet all the requirements for being able to buy this item:
    const meta = model.metadata;
    if (
      this.game.ironWill &&
      meta.effects &&
      meta.effects["maxKittens"] > 0 &&
      this.game.science.get("archery").researched
    ) {
      //Show a confirmation message if we're building something that would break Iron Will mode.
      const def = $.Deferred<BuyItemResult>();
      const self = this;
      this.game.ui.confirm(
        "",
        $I("iron.will.break.confirmation.msg"),
        function () {
          const defResult = self._buyItem_step2(model, event);
          def.resolve(defResult);
        },
        function () {
          def.resolve({
            itemBought: false,
            reason: "player-denied",
          });
        },
      );
      return {
        itemBought: false,
        reason: "require-confirmation",
        def: def,
      };
    } else {
      return this._buyItem_step2(model, event, buyType);
    }
  }

  buyItemAll(model: M, event?: Event, _callback?: () => void): BuyItemResult {
    return this.buyItem(model, event, "all" /*isBuyAll*/);
  }

  _buyItem_step2(model: M, event?: Event, buyType?: string): BuyItemResult {
    if (!event) {
      event = {} as Event; /*event is an optional parameter*/
    }
    const mouseEvent = event as MouseEvent;
    //This is what we pass to the callback function if we succeed:
    const resultIfBuySuccessful = this.game.devMode ? "dev-mode" : "paid-for";

    const meta = model.metadata;
    if (!meta.noStackable && buyType == "all") {
      const maxBld = 10000;
      if (this.game.opts.noConfirm) {
        this.build(model, maxBld);
        return {
          itemBought: true,
          reason: resultIfBuySuccessful,
        };
      } else {
        const self = this;
        const def = $.Deferred<BuyItemResult>();
        this.game.ui.confirm(
          $I("construct.all.confirmation.title"),
          $I("construct.all.confirmation.msg"),
          function () {
            self.build(model, maxBld);
            def.resolve({
              itemBought: true,
              reason: resultIfBuySuccessful,
            });
          },
          function () {
            def.resolve({
              itemBought: false,
              reason: "player-denied",
            });
          },
        );
        return {
          itemBought: false,
          reason: "require-confirmation",
          def: def,
        };
      }
    } else if (
      !meta.noStackable &&
      (mouseEvent.ctrlKey || mouseEvent.metaKey) /*osx tears*/
    ) {
      this.build(model, this.game.opts.batchSize || 10);
      return {
        itemBought: true,
        reason: resultIfBuySuccessful,
      };
    } else {
      this.build(model, 1);
      return {
        itemBought: true,
        reason: resultIfBuySuccessful,
      };
    }
  }

  /**
   * Ultimate entry point to building construction
   * @param {*} model
   * @param {*} maxBld
   *
   */
  build(model: M, maxBld: number): number {
    const meta = model.metadata;
    let counter = 0;
    if (
      typeof meta.limitBuild == "number" &&
      meta.limitBuild - meta.val < maxBld
    ) {
      maxBld = meta.limitBuild - meta.val;
    }

    if (!model.enabled && !this.game.devMode) {
      return 0;
    }

    while ((this.game.devMode || this.hasResources(model)) && maxBld > 0) {
      this.incrementValue(model);
      this.payPrice(model);

      counter++;
      maxBld--;
    }

    if (!counter) {
      return 0;
    }

    if (counter > 1) {
      this.game.msg(
        $I("construct.all.msg", [this.getLabel(model), counter]),
        "notice",
      );
    }

    if (meta.breakIronWill) {
      this.game.ironWill = false;
      const liberty = this.game.science.getPolicy("liberty");
      if (liberty.calculateEffects) {
        liberty.calculateEffects(liberty, this.game);
      }
      const zebraOutpostMeta =
        this.game.bld.getBuildingExt("zebraOutpost").meta;
      if (zebraOutpostMeta.calculateEffects) {
        zebraOutpostMeta.calculateEffects(zebraOutpostMeta, this.game);
      }
      zebraOutpostMeta.jammed = false;
      this.game.upgrade({
        policies: ["sharkRelationsBotanists"],
        upgrades: ["huntingArmor", "bolas", "compositeBow"],
      });
      this.game.diplomacy.onLeavingIW();
    }

    if (meta.unlocks) {
      this.game.unlock(meta.unlocks);
    }

    if (meta.calculateEffects) {
      meta.calculateEffects(meta, this.game);
      this.game.calendar.cycleEffectsBasics(meta.effects, meta.name); //(Only relevant for space buildings)
    }
    if (meta.unlockScheme && meta.val >= meta.unlockScheme.threshold) {
      this.game.ui.unlockScheme(meta.unlockScheme.name);
    }

    if (meta.updateEffects) {
      meta.updateEffects(meta, this.game);
    }
    this.publishMetaChanged(meta);

    const systemId = this.undoSystemId();
    if (systemId !== null) {
      const undo = this.game.registerUndoChange();
      undo.addEvent(
        systemId,
        {
          action: this.undoBuildAction(),
          metaId: meta.name,
          val: counter,
        },
        $I("ui.undo.bld.build", [counter, this.undoLabel(model)]),
      );
    }

    return counter;
  }

  sell(event: Event, model: M): number {
    const amtSold = super.sell(event, model);
    const systemId = this.undoSystemId();
    const action = this.undoSellAction();

    if (amtSold > 0 && systemId !== null && action !== null) {
      const undo = this.game.registerUndoChange();
      undo.addEvent(
        systemId,
        {
          action,
          metaId: model.metadata.name,
          val: amtSold,
        },
        $I("ui.undo.bld.sell", [amtSold, this.undoLabel(model)]),
      );
    }
    return amtSold;
  }

  protected undoSystemId(): string | null {
    return null;
  }

  protected undoBuildAction(): string {
    return "build";
  }

  protected undoSellAction(): string | null {
    return null;
  }

  protected undoLabel(model: M): string | undefined {
    return model.metadata.label;
  }

  incrementValue(model: M): void {
    const meta = model.metadata;
    const allOff = meta.val > 0 && meta.on == 0;
    meta.val++;
    meta.on++;

    // don't turn on the new building if it's .togglable or .togglableOnOff, you already built at least 1, and all were off before,
    // or if it's .togglableOnOff, it's your first, and you don't have paragon
    // (because steamworks isn't useful without upgrades so we don't want to confuse new players)
    if (
      (meta.togglableOnOff &&
        (allOff ||
          (meta.val == 1 && this.game.resPool.get("paragon").value == 0))) ||
      (meta.togglable && allOff)
    ) {
      meta.on--;
    }
  }
}
