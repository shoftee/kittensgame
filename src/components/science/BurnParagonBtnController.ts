export class BurnParagonBtnController
  extends com.nuclearunicorn.game.ui.ButtonController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  getName(_model: ButtonModel): string {
    return $I("prestige.btn.burnParagon.label");
  }

  getDescription(_model: ButtonModel): string {
    return $I("prestige.btn.burnParagon.desc");
  }

  clickHandler(_model: ButtonModel, _event?: Event): void {
    this.game.discardParagon();
  }

  updateVisible(model: ButtonModel): void {
    model.visible = this.game.resPool.get("paragon").value > 0;
  }

  fetchModel(options: ButtonOptions): ButtonModel {
    return super.fetchModel(options);
  }

  fetchExtendedModel(model: ButtonModel): void {
    super.fetchExtendedModel(model);
  }

  getLinks(
    model: ButtonModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }

  buyItem(model: ButtonModel, event?: Event): BuyItemResult {
    return super.buyItem(model, event);
  }
}
