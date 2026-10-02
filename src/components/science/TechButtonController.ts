export class TechButtonController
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

  getType(): "tech" {
    return "tech";
  }

  getMetadata(model: TechBtnModel): Tech {
    if (!model.metaCached) {
      model.metaCached = this.game.science.get(model.options.id);
    }
    return model.metaCached;
  }

  getPrices(model: TechBtnModel): ResourcePrice[] {
    // I want to avoid duplicate code if possible
    return this.game.science.getPrices(model.metadata);
  }

  updateVisible(model: TechBtnModel): void {
    const meta = model.metadata;
    model.visible = meta.unlocked as boolean;

    if (meta.researched && this.game.science.hideResearched) {
      model.visible = false;
    }
  }

  fetchModel(options: TechButtonOptions): TechBtnModel {
    return super.fetchModel(options);
  }

  fetchExtendedModel(model: BuildingBtnModel): void {
    super.fetchExtendedModel(model);
  }

  getDescription(model: BuildingBtnModel): string {
    return super.getDescription(model);
  }

  getLinks(
    model: BuildingBtnModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }

  buyItem(model: BuildingBtnModel, event?: Event): BuyItemResult {
    return super.buyItem(model, event);
  }
}

registerClass(
  "com.nuclearunicorn.game.ui.TechButtonController",
  TechButtonController,
);
