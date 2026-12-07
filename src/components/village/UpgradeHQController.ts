import { BuildingStackableBtnController } from "../BuildingStackableBtnController";

export class UpgradeHQController extends BuildingStackableBtnController<
  BuildingBtnModel,
  UpgradeHQMetadata
> {
  protected getRecipeKey(_model: BuildingBtnModel): FulfillmentKey {
    return "action:upgradeHQ";
  }

  getMetaChangedEvent(): undefined {
    return undefined;
  }

  getMetadata(_model: BuildingBtnModel): UpgradeHQMetadata {
    const map = this.game.village.map;
    return {
      name: "upgradeHQ",
      label: $I("village.btn.upgradeHQ"),
      val: map.hqLevel,
      on: map.hqLevel,
    };
  }

  getDescription(_model: ButtonModel): string {
    return $I("village.btn.upgradeHQ.desc");
  }

  getPrices(_model: ButtonModel): ResourcePrice[] {
    const prices: ResourcePrice[] = [{ name: "manpower", val: 250 }];
    for (let i = 0; i < prices.length; i++) {
      prices[i].val *= Math.pow(1.25, this.game.village.map.hqLevel);
    }
    return prices;
  }

  buyItem(model: BuildingBtnModel, event?: Event): BuyItemResult {
    this.game.ui.render();
    return super.buyItem(model, event);
  }

  incrementValue(model: BuildingBtnModel): void {
    super.incrementValue(model);
    this.game.village.map.hqLevel++;
  }

  hasSellLink(_model: ButtonModel): boolean {
    return false;
  }

  protected updateVisible(model: ButtonModel): void {
    model.visible = true;
  }
}
