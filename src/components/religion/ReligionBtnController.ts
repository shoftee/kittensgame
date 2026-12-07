import { BuildingStackableBtnController } from "../BuildingStackableBtnController";

export class ReligionBtnController extends BuildingStackableBtnController<
  ReligionBtnModel,
  ReligionUpgradeMetadata
> {
  defaults(): ReligionBtnModel {
    const result = super.defaults();
    result.tooltipName = false;
    return result;
  }

  getType(): "religion" {
    return "religion";
  }

  getMetaChangedEvent(): string {
    return "religion/religionUpgradeChanged";
  }

  getMetadata(model: ReligionBtnModel): ReligionUpgradeMetadata {
    if (!model.metaCached) {
      model.metaCached = this.game.religion.getRU(model.options.id);
    }
    return model.metaCached;
  }

  hasSellLink(model: ReligionBtnModel): boolean {
    return (
      !this.game.opts.hideSell &&
      !model.metadata.noStackable &&
      Number(model.metadata.val) > 1
    );
  }

  getPrices(model: ReligionBtnModel): ResourcePrice[] {
    const defaultPrices = super.getPrices(model);
    for (let i = 0; i < defaultPrices.length; i++) {
      if (defaultPrices[i].name == "faith" || defaultPrices[i].name == "gold") {
        defaultPrices[i].val =
          defaultPrices[i].val *
          (1 + this.game.getEffect("religionUpgradesDiscount"));
      }
    }
    return this.game.village.getEffectLeader("wise", defaultPrices);
  }

  updateVisible(model: ReligionBtnModel): void {
    model.visible =
      Number(model.metadata.on) > 0 ||
      this.game.religion.faith >= model.metadata.faith;
  }

  build(model: ReligionBtnModel, opts: number): number {
    const counter = super.build(model, opts);
    if (!counter) {
      // Skip undo if nothing was built
      return 0;
    }
    const undo = this.game.registerUndoChange();
    undo.addEvent(
      this.game.religion.id,
      {
        action: "buildRU",
        metaId: model.metadata.name,
        val: counter,
      },
      $I("ui.undo.bld.build", [counter, model.metadata.label]),
    );
    return counter;
  }

  sell(event: Event, model: ReligionBtnModel): number {
    const amtSold = super.sell(event, model);

    if (amtSold > 0) {
      const undo = this.game.registerUndoChange();
      undo.addEvent(
        this.game.religion.id,
        {
          action: "sellRU",
          metaId: model.metadata.name,
          val: amtSold,
        },
        $I("ui.undo.bld.sell", [amtSold, model.metadata.label]),
      );
    }
    return amtSold;
  }
}
