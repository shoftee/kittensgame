import { BuildingStackableBtnController } from "../BuildingStackableBtnController";

export class PlanetBuildingBtnController extends BuildingStackableBtnController<PlanetBuildingBtnModel> {
  getMetadata(model: PlanetBuildingBtnModel): SpaceBuilding {
    if (!model.metaCached) {
      model.metaCached = this.game.space.getBuilding(model.options.id);
      if (model.metaCached.tooltipNameMobile) {
        model.tooltipNameMobile = true;
      }
    }
    return model.metaCached;
  }

  getType(): "spaceBuilding" {
    return "spaceBuilding";
  }

  getMetaChangedEvent(): string {
    return "space/buildingChanged";
  }

  hasSellLink(_model: PlanetBuildingBtnModel): boolean {
    return !this.game.opts.hideSell;
  }

  getPrices(model: PlanetBuildingBtnModel): ResourcePrice[] {
    const meta = model.metadata;
    const ratio = meta.priceRatio || 1.15;

    const prices = dojo.clone(meta.prices) as ResourcePrice[];
    const pricesDiscount = this.game.getLimitedDR(
      this.game.getEffect(meta.name + "CostReduction"),
      1,
    );
    const priceModifier = 1 - pricesDiscount;
    for (let i = 0; i < prices.length; i++) {
      if (prices[i].name !== "oil") {
        prices[i].val = prices[i].val * Math.pow(ratio, meta.val as number);
      } else {
        prices[i].val = prices[i].val * Math.pow(1.05, meta.val as number);
        const reductionRatio = this.game.getLimitedDR(
          this.game.getEffect("oilReductionRatio"),
          0.75,
        );
        prices[i].val *= 1 - reductionRatio;
      }
      const resPriceDiscount = this.game.getLimitedDR(
        this.game.getEffect(prices[i].name + "CostReduction"),
        1,
      );
      const resPriceModifier = 1 - resPriceDiscount;
      prices[i].val *= priceModifier * resPriceModifier; // CostReduction effects
    }

    if (
      this.game.challenges.isActive("blackSky") &&
      meta.name == "sattelite" &&
      meta.val == 0
    ) {
      for (let i = 0; i < prices.length; i++) {
        prices[i].val *= prices[i].name == "starchart" ? 0 : 14;
      }
    }

    return prices;
  }

  build(model: PlanetBuildingBtnModel, opts: number): number {
    const counter = super.build(model, opts);
    if (!counter) {
      return 0; // Skip undo if nothing was built
    }
    const undo = this.game.registerUndoChange();
    undo.addEvent(
      this.game.space.id,
      {
        action: "build",
        metaId: model.metadata.name,
        val: counter,
      },
      $I("ui.undo.bld.build", [counter, model.metadata.label]),
    );
    return counter;
  }

  sell(event: Event, model: PlanetBuildingBtnModel): number {
    const amtSold = super.sell(event, model);

    if (amtSold > 0) {
      const undo = this.game.registerUndoChange();
      undo.addEvent(
        this.game.space.id,
        {
          action: "sell",
          metaId: model.metadata.name,
          val: amtSold,
        },
        $I("ui.undo.bld.sell", [amtSold, model.metadata.label]),
      );
    }
    return amtSold;
  }
}

registerClass(
  "classes.ui.space.PlanetBuildingBtnController",
  PlanetBuildingBtnController,
);
