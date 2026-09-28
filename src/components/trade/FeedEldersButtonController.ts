export class FeedEldersButtonController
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
    return $I("trade.msg.elders.feed");
  }

  getDescription(_model: ButtonModel): string {
    return $I("trade.msg.elders.feed.desc");
  }

  clickHandler(_model: ButtonModel, event: MouseEvent | KeyboardEvent): void {
    const batchSize = event.shiftKey
      ? 10000
      : event.ctrlKey || event.metaKey
        ? (this.game.opts.batchSize ?? 1)
        : 1;
    this.game.diplomacy.feedElders(batchSize);
  }

  buyItem(model: ButtonModel, event?: Event): BuyItemResult {
    return super.buyItem(model, event);
  }
}
