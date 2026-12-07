import { BuildingStackableBtnController } from "../BuildingStackableBtnController";
import { ButtonTooltipController } from "../../tooltips/ButtonTooltipController";
import { BuildingStackableTooltipController } from "../../tooltips/BuildingStackableTooltipController";

export class PactsBtnController extends BuildingStackableBtnController<
  PactBtnModel,
  Pact
> {
  protected createTooltipController(): ButtonTooltipController {
    return new BuildingStackableTooltipController({ showName: true });
  }

  getMetaChangedEvent(): string {
    return "religion/pactChanged";
  }

  protected getRecipeKey(model: PactBtnModel): FulfillmentKey {
    return `pact:${model.metadata.name}`;
  }

  getMetadata(model: PactBtnModel): Pact {
    return this.game.religion.getPact(model.options.id);
  }

  protected updateEnabled(model: PactBtnModel): void {
    super.updateEnabled(model);
    if (
      this.game.getEffect("pactsAvailable") <= 0 &&
      model.metadata.effects["pactsAvailable"] != 0
    ) {
      model.enabled = false;
    }
  }

  getPrices(model: PactBtnModel): ResourcePrice[] {
    const retVal = super.getPrices(model);
    const upfront = this.game.getEffect("pactNecrocornUpfrontCost");
    if (!model.metadata.special && upfront > 0) {
      retVal.push({ name: "necrocorn", val: upfront });
    }
    return retVal;
  }

  shouldBeBought(model: PactBtnModel, game: GamePage): boolean {
    return (
      game.getEffect("pactsAvailable") +
        model.metadata.effects["pactsAvailable"] >=
      0
    );
  }

  buyItem(model: PactBtnModel, event?: Event): BuyItemResult {
    this.game.updateCaches();
    this.updateEnabled(model);

    if (!this.hasResources(model) && !this.game.devMode) {
      return {
        itemBought: false,
        reason: "cannot-afford",
      };
    }
    if (!this.shouldBeBought(model, this.game)) {
      return {
        itemBought: false,
        reason: "already-bought",
      };
    }
    return this._buyItem_step2(model, event);
  }

  build(model: PactBtnModel, maxBld: number): number {
    const meta = model.metadata;
    let counter = 0;
    if (
      typeof meta.limitBuild == "number" &&
      meta.limitBuild - meta.val < maxBld
    ) {
      maxBld = meta.limitBuild - meta.val;
    }
    if (meta.effects["pactsAvailable"] != 0) {
      maxBld = Math.min(
        maxBld,
        this.game.getEffect("pactsAvailable") / -meta.effects["pactsAvailable"],
      );
    }
    if ((model.enabled && this.hasResources(model)) || this.game.devMode) {
      while (this.hasResources(model) && maxBld > 0) {
        this.incrementValue(model);
        this.payPrice(model);
        counter++;
        maxBld--;
      }

      if (
        !meta.notAddDeficit &&
        this.game.getEffect("pactNecrocornUpfrontCost") <= 0
      ) {
        //Having positive "pactNecrocornUpfrontCost" removes immediate debt accumulation when the player buys a Pact.
        this.game.religion.pactsManager.necrocornDeficit += 0.5 * counter;
      }
      if (counter > 1) {
        this.game.msg(meta.label + " x" + counter + " constructed.", "notice");
      }

      if (meta.breakIronWill) {
        this.game.ironWill = false;
      }

      if (meta.unlocks) {
        this.game.unlock(meta.unlocks);
      }

      if (meta.unlockScheme && meta.val >= meta.unlockScheme.threshold) {
        this.game.ui.unlockScheme(meta.unlockScheme.name);
      }

      if (meta.updateEffects) {
        meta.updateEffects(meta, this.game);
      }
      this.publishMetaChanged(meta);
      if (meta.updatePreDeficitEffects) {
        meta.updatePreDeficitEffects(this.game);
      }
      if (!meta.special) {
        //Potential performance optimization where we batch this in with the previous call a few lines above here, so we only call game.upgrade once.
        this.game.upgrade({
          policies: ["feedingFrenzy"],
        });
      }
      this.game.religion.getZU("blackPyramid").jammed = false;
    }

    if (counter) {
      const undo = this.game.registerUndoChange();
      undo.addEvent(
        this.game.religion.id,
        {
          action: "buyPact",
          metaId: model.metadata.name,
          val: counter,
        },
        $I("ui.undo.religion.pact", [counter, model.metadata.label]),
      );
    }
    return counter;
  }
}

registerClass(
  "com.nuclearunicorn.game.ui.PactsBtnController",
  PactsBtnController,
);
