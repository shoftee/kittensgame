import { BuildingNotStackableBtnController } from "../BuildingNotStackableBtnController";

export class ZebraUpgradeButtonController extends BuildingNotStackableBtnController<
  ZebraUpgradeOptions,
  ZebraUpgradeBtnModel
> {
  defaults(): BuildingBtnModel {
    const result = super.defaults();
    result.tooltipName = true;
    result.simplePrices = false;
    return result;
  }

  getMetadata(model: ZebraUpgradeBtnModel): ZebraUpgradeMetadata {
    if (!model.metaCached) {
      model.metaCached = this.game.workshop.getZebraUpgrade(model.options.id);
    }
    return model.metaCached;
  }

  getType(): "zebraUpgrades" {
    return "zebraUpgrades";
  }

  getPrices(model: ZebraUpgradeBtnModel): ResourcePrice[] {
    return this.game.village.getEffectLeader(
      "scientist",
      super.getPrices(model),
    );
  }

  updateVisible(model: ZebraUpgradeBtnModel): void {
    const upgrade = model.metadata;
    model.visible = upgrade.unlocked as boolean;

    if (upgrade.researched && this.game.workshop.hideResearched) {
      model.visible = false;
    }
  }
}

registerClass(
  "com.nuclearunicorn.game.ui.ZebraUpgradeButtonController",
  ZebraUpgradeButtonController,
);
