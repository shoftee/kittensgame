import { MetadataBtnController } from "./MetadataBtnController";

export abstract class BuildingBtnController<
  M extends BuildingBtnModel = BuildingBtnModel,
  Meta extends MetadataSource = MetadataSource,
> extends MetadataBtnController<ButtonOptions, Meta, M> {
  fetchModel(options: ButtonOptions): M {
    const self = this;
    const model = super.fetchModel(options);

    model.hasSellLink = this.hasSellLink(model);
    model.showSellLink =
      model.metadata && model.metadata.val && model.hasSellLink;
    if (model.showSellLink) {
      model.sellLink = {
        title: $I("btn.sell.minor"),
        handler: function (event: MouseEvent) {
          return self.sell(event, model);
        },
        tooltipPayload: function () {
          return ButtonModernHelper.getSellTooltip(self.game, model);
        },
      };
    }

    if (typeof model.metadata.togglableOnOff != "undefined") {
      model.togglableOnOffLink = {
        title: model.metadata.on ? $I("btn.on.minor") : $I("btn.off.minor"),
        tooltip: model.metadata.on
          ? $I("btn.on.tooltip")
          : $I("btn.off.tooltip"),
        cssClass: model.metadata.on ? "bld-on" : "bld-off",
        //reserved for mobile
        //if you remove it one more time I will find where you live
        enabled: model.metadata.val > 0,
        handler: function (_btn: MouseEvent) {
          self.handleTogglableOnOffClick(model);
        },
      };
    }

    if (
      typeof model.metadata.isAutomationEnabled == "boolean" ||
      // stage hack
      (model.metadata.stages &&
        typeof model.metaAccessor?.meta.isAutomationEnabled == "boolean")
    ) {
      model.toggleAutomationLink = {
        title: model.metadata.isAutomationEnabled ? "A" : "*",
        tooltip: model.metadata.isAutomationEnabled
          ? $I("btn.aon.tooltip")
          : $I("btn.aoff.tooltip"),
        // reserved for mobile
        // if you remove it one more time I will find where you live
        enabled: model.metadata.val > 0,
        cssClass: model.metadata.isAutomationEnabled ? "auto-on" : "auto-off",
        handler: function (_btn: MouseEvent) {
          self.handleToggleAutomationLinkClick(model);
        },
      };
    }
    model.togglable = model.metadata.togglable;
    model.hasResourceHover = true;
    return model;
  }

  getLinks(model: M): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    const segments = [];
    if (model.sellLink) {
      segments.push(model.sellLink);
    }
    if (model.togglable && model.offLinks && model.addLinks) {
      segments.push(model.offLinks, model.addLinks);
    }
    if (model.togglableOnOffLink) {
      segments.push(model.togglableOnOffLink);
    }
    if (model.toggleAutomationLink) {
      segments.push(model.toggleAutomationLink);
    }
    return segments;
  }

  projectEffectValue(
    model: M,
    effectName: string,
    currentValue: number,
  ): number {
    const underlying = model.metadata;
    if (!underlying.updateEffects) {
      return currentValue;
    }

    underlying.on++;
    underlying.updateEffects(underlying, this.game);
    this.game.calendar.cycleEffectsBasics(underlying.effects, underlying.name);
    const nextEffectValue = underlying.effects[effectName];
    underlying.on--;
    underlying.updateEffects(underlying, this.game);
    this.game.calendar.cycleEffectsBasics(underlying.effects, underlying.name);

    if (!nextEffectValue) {
      return currentValue;
    }
    return nextEffectValue * (underlying.on + 1) - currentValue * underlying.on;
  }

  refund(model: M): void {
    if (!model.prices.length) {
      console.warn(
        "unable to refund building, no prices specified in metadata :O",
      );
      return;
    }
    for (let i = 0; i < model.prices.length; i++) {
      const price = model.prices[i];

      const res = this.game.resPool.get(price.name);
      if (res.isRefundable(this.game) && !price.isTemporary) {
        this.game.resPool.addResEvent(
          price.name,
          price.val * model.refundPercentage,
        );
      }
    }
  }

  payPriceForUndoRefund(model: M): void {
    if (!model.prices.length) {
      console.warn(
        "unable pay prices for undo refund a building, no prices specified in metadata :O",
      );
      return;
    }
    for (let i = 0; i < model.prices.length; i++) {
      const price = model.prices[i];

      const res = this.game.resPool.get(price.name);
      if (res.isRefundable(this.game) && !price.isTemporary) {
        this.game.resPool.addResEvent(
          price.name,
          -price.val * model.refundPercentage,
        );
      }
    }
    model.prices = this.getPrices(model);
  }

  hasSellLink(_model: M): boolean {
    return false;
  }

  // Called whenever we turn the building on or off.
  // The function was previously empty, so I repurposed it for possible non-proportional calculations.
  metadataHasChanged(model: M): void {
    const meta = model.metadata;
    if (meta.calculateEffects) {
      meta.calculateEffects(meta, this.game);
      this.game.calendar.cycleEffectsBasics(meta.effects, meta.name); //(Only relevant for space buildings)
    }
  }

  getMetaChangedEvent(): string | undefined {
    return "buildings/buildingChanged";
  }

  publishMetaChanged(meta: Meta): void {
    const event = this.getMetaChangedEvent();
    if (event) {
      publish(event, meta.name);
    }
  }

  off(model: M, amt?: number): void {
    amt = amt || 1;

    const building = model.metadata;
    if (amt > building.on) {
      amt = building.on as number;
    }

    if (building.on >= amt) {
      building.on = (building.on as number) - amt;
      if (building.stages && model.metaAccessor) {
        const meta = model.metaAccessor.meta;
        meta.on = (meta.on as number) - amt; //stage hack
      }
      this.metadataHasChanged(model);
      if (building.upgrades) {
        this.game.upgrade(building.upgrades);
      }
      this.publishMetaChanged(building);
    }
  }

  offAll(model: M): void {
    const building = model.metadata;
    if (building.on) {
      building.on = 0;
      if (building.stages && model.metaAccessor) {
        model.metaAccessor.meta.on = 0; //stage hack
      }
      this.metadataHasChanged(model);
      if (building.upgrades) {
        this.game.upgrade(building.upgrades);
      }
      this.publishMetaChanged(building);
    }
  }

  on(model: M, amt?: number): void {
    amt = amt || 1;

    const building = model.metadata;
    if (amt > building.val - building.on) {
      amt = building.val - building.on;
    }

    if (building.on + amt <= building.val) {
      building.on = (building.on as number) + amt;
      if (building.stages && model.metaAccessor) {
        const meta = model.metaAccessor.meta;
        meta.on = (meta.on as number) + amt; //stage hack
      }
      this.metadataHasChanged(model);
      if (building.upgrades) {
        this.game.upgrade(building.upgrades);
      }
      this.publishMetaChanged(building);
    }
  }

  onAll(model: M): void {
    const building = model.metadata;
    if (building.on < building.val) {
      building.on = building.val;
      if (building.stages && model.metaAccessor) {
        model.metaAccessor.meta.on = building.val; //stage hack
      }
      this.metadataHasChanged(model);
      if (building.upgrades) {
        this.game.upgrade(building.upgrades);
      }
      this.publishMetaChanged(building);
    }
  }

  /**
   * Returns the number of buildings sold.
   */
  sell(event: Event, model: M): number {
    const building = model.metadata;
    const mouseEvent = event as MouseEvent;

    // Allow buildings to override sell button with custom actions
    // But, proceed with normal action as well if true returned.
    if (building.canSell) {
      if (!building.canSell(building, this.game)) {
        return 0;
      }
    }

    const start = building.val;
    let end = building.val - 1;
    if (mouseEvent.ctrlKey || mouseEvent.metaKey /*osx tears*/) {
      end = Math.max(0, building.val - (this.game.opts.batchSize || 10));
    }
    if (end > 0 && event && mouseEvent.shiftKey) {
      //no need to confirm if selling just 1
      end = 0;
      if (this.game.opts.noConfirm) {
        this.sellInternal(model, end, true /*requireSellLink*/);
        return start;
      } else {
        const self = this;
        let amtSold = 0;
        this.game.ui.confirm(
          $I("sell.all.confirmation.title"),
          $I("sell.all.confirmation.msg"),
          function () {
            amtSold = self.sellInternal(model, end, true /*requireSellLink*/);
          },
        );
        return amtSold;
      }
    } else if (end >= 0) {
      return this.sellInternal(model, end, true /*requireSellLink*/);
    }
    return 0;
  }

  /**
   * Performs the game-logic of selling a building.
   * @param model	Object representing the building to be sold.
   * @param end		Number representing when to stop selling the building.  Expected to be a nonnegative integer.
   * @param requireSellLink	Boolean.  If true, in between each iteration we check to see if the building has a sell link.
   * 					If the building doesn't have the sell link, we stop selling at that point.
   * 					Note that in order to have a sell link, game.opts.hideSell must be false.
   * 					If this parameter is false, we don't perform such a check & keep selling until we reach end.
   * 					This feature exists so that Order of the Sun upgrades can have additional requirements
   * 					for when they can be sold, but also so that those requirements can be bypassed
   * 					for purposes such as the implementation of the undo feature.
   * @return The number of buildings actually sold.
   */
  sellInternal(model: M, end: number, requireSellLink: boolean): number {
    //Check input parameters for validity.
    if (typeof requireSellLink !== "boolean") {
      console.warn(
        'Boolean parameter "requireSellLink" was not specified, defaulting to false.',
      );
      requireSellLink = false;
    }

    let counter = 0;
    const building = model.metadata;
    while (building.val > end) {
      this.decrementValue(model);
      counter += 1;

      model.prices = this.getPrices(model);
      this.refund(model);

      if (requireSellLink && !this.hasSellLink(model)) {
        //religion upgrades can't sell past 1
        break;
      }
    }

    this.metadataHasChanged(model);
    if (building.upgrades) {
      this.game.upgrade(building.upgrades);
    }
    this.publishMetaChanged(building);
    this.game.render();
    return counter;
  }

  decrementValue(model: M): void {
    const building = model.metadata;
    if (building) {
      building.val--;
    }
    if (building.on > building.val) {
      building.on = building.val;
    }
  }

  handleTogglableOnOffClick(model: M): void {
    const building = model.metadata;

    building.on = building.on ? 0 : building.val; //legacy safe switch
    if (building.upgrades) {
      this.game.upgrade(building.upgrades);
    }
    this.publishMetaChanged(building);
  }

  handleToggleAutomationLinkClick(model: M): void {
    const building = model.metadata;
    building.isAutomationEnabled = !building.isAutomationEnabled;
    this.game.upgrade({ buildings: [building.name] });
  }
}
