export class ResetFaithBtnController
  extends com.nuclearunicorn.game.ui.ButtonController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  fetchModel(options: ButtonOptions): ButtonModel {
    return super.fetchModel(options);
  }

  getName(_model: ButtonModel): string {
    const ttPlus1 = this.game.religion.transcendenceTier + 1;
    return (
      '<div class="label"><span class="label-content">' +
      $I("religion.adoreBtn.label") +
      "</span></div>" +
      (this.game.religion.getRU("transcendence")?.on
        ? "<div>[×" + ttPlus1 * ttPlus1 + "]</div>"
        : "")
    );
  }

  getDescription(_model: ButtonModel): string {
    return $I("religion.adoreBtn.desc");
  }

  clickHandler(_model: ButtonModel, _event: Event): void {
    this.game.religion.resetFaith(1.01, true);
  }

  updateVisible(model: ButtonModel): void {
    model.visible = Boolean(this.game.religion.getRU("apocripha")?.on);
  }

  fetchExtendedModel(model: ButtonModel): void {
    super.fetchExtendedModel(model);
  }

  buyItem(model: ButtonModel, event?: Event): BuyItemResult {
    return super.buyItem(model, event);
  }

  getLinks(
    model: ButtonModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}
