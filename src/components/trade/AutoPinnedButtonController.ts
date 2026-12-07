export class AutoPinnedButtonController
  extends com.nuclearunicorn.game.ui.ButtonController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  defaults(): ButtonModel {
    const result = super.defaults();
    result.hasResourceHover = false;
    result.simplePrices = false;
    return result;
  }

  getName(_model: ButtonModel): string {
    const isAutoPinned = this.game.diplomacy.get("leviathans").autoPinned;
    return isAutoPinned
      ? $I("trade.autopinned.labelOn")
      : $I("trade.autopinned.labelOff");
  }

  getDescription(_model: ButtonModel): string {
    return $I("trade.autopinned.desc");
  }

  clickHandler(_model: ButtonModel, _event: Event): void {
    const race = this.game.diplomacy.get("leviathans");
    race.autoPinned = !race.autoPinned;
  }

  fetchModel(options: ButtonOptions): AutoPinnedBtnModel {
    const model = super.fetchModel(options);
    model.pinLink = this._newLink();
    return model;
  }

  getLinks(model: AutoPinnedBtnModel): ButtonSegmentModel[] {
    return [model.pinLink];
  }

  _newLink(): ButtonSegmentModel {
    const race = this.game.diplomacy.get("leviathans");
    return {
      title: race.pinned ? "[v]" : "[ ]",
      tooltip: race.pinned
        ? $I("trade.embassy.pinned")
        : $I("trade.embassy.unpinned"),
      handler: function () {
        race.pinned = !race.pinned;
      },
    };
  }

  hasSellLink(_model: ButtonModel): boolean {
    return false;
  }

  updateVisible(model: ButtonModel): void {
    model.visible = true;
  }

  fetchExtendedModel(model: ButtonModel): void {
    super.fetchExtendedModel(model);
  }

  buyItem(model: ButtonModel, event?: Event): BuyItemResult {
    return super.buyItem(model, event);
  }
}
