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

  protected getRecipeKey(model: ZebraUpgradeBtnModel): FulfillmentKey {
    return `zebra:${model.metadata.name}`;
  }

  getMetadata(model: ZebraUpgradeBtnModel): ZebraUpgradeMetadata {
    return this.game.workshop.getZebraUpgrade(model.options.id);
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

  protected updateVisible(model: ZebraUpgradeBtnModel): void {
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
