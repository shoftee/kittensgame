export class PrestigeBtnController
  extends com.nuclearunicorn.game.ui.BuildingNotStackableBtnController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  fetchModel(options: ButtonOptions): PrestigeBtnModel {
    return super.fetchModel(options);
  }

  getMetadata(model: PrestigeBtnModel): UpgradeMetadata {
    if (!model.metaCached) {
      model.metaCached = this.game.prestige.getPerk(
        model.options.id as string,
      ) as UpgradeMetadata;
    }
    return model.metaCached;
  }

  buyItem(model: PrestigeBtnModel, event?: Event): BuyItemResult {
    if (this.game.science.get("metaphysics").researched) {
      return super.buyItem(model, event);
    } else {
      return {
        itemBought: false,
        reason: "not-unlocked",
      };
    }
  }

  updateVisible(model: PrestigeBtnModel): void {
    const meta = model.metadata;
    model.visible =
      meta.unlocked &&
      (meta.researched || this.game.science.get("metaphysics").researched);

    if (meta.researched && this.game.prestige.hideResearched) {
      model.visible = false;
    }
  }

  fetchExtendedModel(model: ButtonModel): void {
    super.fetchExtendedModel(model);
  }

  getDescription(model: ButtonModel): string {
    return super.getDescription(model);
  }

  getLinks(
    model: ButtonModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}

interface PrestigeBtnModel extends BuildingBtnModel {
  metaCached?: UpgradeMetadata;
}
