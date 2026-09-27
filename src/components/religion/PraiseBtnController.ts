export class PraiseBtnController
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
    if (this.game.religion.faithRatio > 0) {
      const progressDisplayed = this.game.getDisplayValueExt(
        this.game.religion.getApocryphaBonus() * 100,
        true,
        false,
        3,
      );
      return (
        '<div class="label"><span class="label-content">' +
        $I("religion.praiseBtn.label") +
        '</span></div><div class="progress">[' +
        progressDisplayed +
        "%]</div>"
      );
    } else {
      return $I("religion.praiseBtn.label");
    }
  }

  getDescription(_model: ButtonModel): string {
    return $I("religion.praiseBtn.desc");
  }

  clickHandler(_model: ButtonModel, _event: Event): void {
    this.game.religion.praise();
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
