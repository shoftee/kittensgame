import { BuildingStackableBtnController } from "../BuildingStackableBtnController";
import { clone } from "../../clone";

export class PlanetBuildingBtnController extends BuildingStackableBtnController<PlanetBuildingBtnModel> {
  protected getRecipeKey(model: PlanetBuildingBtnModel): FulfillmentKey {
    return `spaceBld:${model.metadata.name}`;
  }

  getMetadata(model: PlanetBuildingBtnModel): SpaceBuilding {
    const meta = this.game.space.getBuilding(model.options.id);
    if (meta.tooltipNameMobile) {
      model.tooltipNameMobile = true;
    }
    return meta;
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

    const prices = clone(meta.prices) as ResourcePrice[];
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

  protected undoSystemId(): string {
    return this.game.space.id;
  }

  protected undoSellAction(): string {
    return "sell";
  }
}

registerClass(
  "classes.ui.space.PlanetBuildingBtnController",
  PlanetBuildingBtnController,
);
