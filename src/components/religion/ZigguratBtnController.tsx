import { BuildingStackableBtnController } from "../BuildingStackableBtnController";

export class ZigguratBtnController extends BuildingStackableBtnController<
  ZigguratBtnModel,
  ZigguratUpgradeMetadata
> {
  defaults(): ZigguratBtnModel {
    const result = super.defaults();
    result.tooltipName = false;
    return result;
  }

  getType(): "zigguratUpgrades" {
    return "zigguratUpgrades";
  }

  getMetaChangedEvent(): string {
    return "religion/zigguratUpgradeChanged";
  }

  getMetadata(model: ZigguratBtnModel): ZigguratUpgradeMetadata {
    if (!model.metaCached) {
      model.metaCached = this.game.religion.getZU(model.options.id);
    }
    return model.metaCached;
  }

  getName(model: ZigguratBtnModel): React.ReactNode {
    const meta = model.metadata;
    if (meta.name == "marker" && Number(meta.val) > 0) {
      const progress = this.game.toDisplayPercentage(
        this.game.religion.corruption,
        0,
        true,
      );
      return `${meta.label} [${progress}%] (${meta.val})`;
    } else {
      return super.getName(model);
    }
  }

  // zigguratIvoryPriceRatio applies an additive modifier to the price ratio, but only for ivory
  getPrices(model: ZigguratBtnModel): ResourcePrice[] {
    const meta = model.metadata;
    const ratio = meta.priceRatio || 1;
    const ivoryRatio = Math.max(
      ratio + this.game.getEffect("zigguratIvoryPriceRatio"),
      1,
    );
    const prices = [];
    const pricesDiscount = this.game.getLimitedDR(
      this.game.getEffect(meta.name + "CostReduction"),
      1,
    );
    const priceModifier = 1 - pricesDiscount;

    for (let i = 0; i < meta.prices.length; i++) {
      let resPriceDiscount = this.game.getEffect(
        meta.prices[i].name + "CostReduction",
      );
      resPriceDiscount = this.game.getLimitedDR(resPriceDiscount, 1);
      const resPriceModifier = 1 - resPriceDiscount;
      const ratioToUse = meta.prices[i].name == "ivory" ? ivoryRatio : ratio;

      prices.push({
        val:
          meta.prices[i].val *
          Math.pow(ratioToUse, Number(meta.val)) *
          resPriceModifier *
          priceModifier,
        name: meta.prices[i].name,
      });
    }
    return prices;
  }

  build(model: ZigguratBtnModel, opts: number): number {
    const counter = super.build(model, opts);
    if (!counter) {
      return 0; // Skip undo if nothing was built
    }
    const undo = this.game.registerUndoChange();
    undo.addEvent(
      this.game.religion.id,
      {
        action: "buildZU",
        metaId: model.metadata.name,
        val: counter,
      },
      $I("ui.undo.bld.build", [counter, model.metadata.label]),
    );
    return counter;
  }
}

registerClass(
  "com.nuclearunicorn.game.ui.ZigguratBtnController",
  ZigguratBtnController,
);
