export class VillageButtonController
  extends com.nuclearunicorn.game.ui.ButtonController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  fetchModel(options: ButtonOptions): ButtonModel {
    return super.fetchModel(options) as ButtonModel;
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

  buyItem(model: ButtonModel, event?: Event): BuyItemResult {
    return super.buyItem(model, event);
  }

  defaults(): ButtonModel {
    const result = super.defaults() as ButtonModel;
    result.simplePrices = false;
    result.hasResourceHover = true;
    return result;
  }
}
