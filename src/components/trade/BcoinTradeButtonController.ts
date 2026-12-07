export class BcoinTradeButtonController
  extends com.nuclearunicorn.game.ui.ButtonController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  fetchModel(options: BcoinTradeOptions): ButtonModel<BcoinTradeOptions> {
    return super.fetchModel(options);
  }

  getName(model: ButtonModel<BcoinTradeOptions>): string {
    return $I("trade.bcoin." + model.options.trade);
  }

  getDescription(model: ButtonModel<BcoinTradeOptions>): string {
    return $I("trade.bcoin." + model.options.trade + ".desc");
  }

  clickHandler(model: ButtonModel<BcoinTradeOptions>, _event?: Event): void {
    if (model.options.trade == "sell") {
      this.game.diplomacy.sellBcoin();
      return;
    }
    this.game.diplomacy.buyBcoin();
  }

  buyItem(model: ButtonModel, event?: Event): BuyItemResult {
    return super.buyItem(model, event);
  }
}
