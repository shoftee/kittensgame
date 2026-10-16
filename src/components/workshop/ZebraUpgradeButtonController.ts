import { NotStackableBtnController } from "../NotStackableBtnController";
import { ButtonTooltipController } from "../../tooltips/ButtonTooltipController";
import { MetadataTooltipController } from "../../tooltips/MetadataTooltipController";

export class ZebraUpgradeButtonController extends NotStackableBtnController<
  ZebraUpgradeOptions,
  ZebraUpgradeBtnModel
> {
  protected createTooltipController(): ButtonTooltipController {
    return new MetadataTooltipController({
      showName: true,
      simplePrices: false,
    });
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
    model.visible = upgrade.unlocked;

    if (upgrade.researched && this.game.workshop.hideResearched) {
      model.visible = false;
    }
  }
}

registerClass(
  "com.nuclearunicorn.game.ui.ZebraUpgradeButtonController",
  ZebraUpgradeButtonController,
);
