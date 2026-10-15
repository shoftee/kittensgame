import { BuildingStackableBtnController } from "../BuildingStackableBtnController";

export class UpgradeHQController extends BuildingStackableBtnController<
  UpgradeHQBtnModel,
  UpgradeHQMetadata
> {
  getMetaChangedEvent(): undefined {
    return undefined;
  }

  getMetadata(model: UpgradeHQBtnModel): UpgradeHQMetadata {
    const map = this.game.village.map;
    if (!model.metaCached) {
      model.metaCached = {
        name: "upgradeHQ",
        label: $I("village.btn.upgradeHQ"),
        val: map.hqLevel,
        on: map.hqLevel,
      };
    }
    return model.metaCached;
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

  buyItem(model: UpgradeHQBtnModel, event?: Event): BuyItemResult {
    this.game.ui.render();
    return super.buyItem(model, event);
  }

  incrementValue(model: UpgradeHQBtnModel): void {
    super.incrementValue(model);
    this.game.village.map.hqLevel++;
  }

  hasSellLink(_model: ButtonModel): boolean {
    return false;
  }

  updateVisible(model: ButtonModel): void {
    model.visible = true;
  }
}
