export class TranscendenceBtnController
  extends com.nuclearunicorn.game.ui.BuildingStackableBtnController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  defaults(): BuildingBtnModel {
    const result = super.defaults();
    result.tooltipName = false;
    return result;
  }

  getMetadata(model: TranscendenceBtnModel): TranscendenceUpgradeMetadata {
    if (!model.metaCached) {
      model.metaCached = this.game.religion.getTU(model.options.id);
    }
    return model.metaCached;
  }

  fetchModel(options: ButtonOptions): BuildingBtnModel {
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

  sell(event: Event, model: ButtonModel): number {
    return super.sell(event, model);
  }

  hasSellLink(model: ButtonModel): boolean {
    return super.hasSellLink(model);
  }

  off(model: ButtonModel, amt?: number): void {
    super.off(model, amt);
  }

  on(model: ButtonModel, amt?: number): void {
    super.on(model, amt);
  }

  offAll(model: ButtonModel): void {
    super.offAll(model);
  }

  onAll(model: ButtonModel): void {
    super.onAll(model);
  }
}

registerClass(
  "classes.ui.TranscendenceBtnController",
  TranscendenceBtnController,
);
