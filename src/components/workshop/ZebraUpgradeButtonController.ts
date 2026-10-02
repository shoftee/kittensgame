export class ZebraUpgradeButtonController
  extends com.nuclearunicorn.game.ui.BuildingNotStackableBtnController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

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

  fetchModel(options: ZebraUpgradeOptions): ZebraUpgradeBtnModel {
    return super.fetchModel(options);
  }

  fetchExtendedModel(model: BuildingBtnModel): void {
    super.fetchExtendedModel(model);
  }

  getDescription(model: BuildingBtnModel): string {
    return super.getDescription(model);
  }

  buyItem(model: BuildingBtnModel, event?: Event): BuyItemResult {
    return super.buyItem(model, event);
  }

  getLinks(
    model: BuildingBtnModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}

registerClass(
  "com.nuclearunicorn.game.ui.ZebraUpgradeButtonController",
  ZebraUpgradeButtonController,
);
