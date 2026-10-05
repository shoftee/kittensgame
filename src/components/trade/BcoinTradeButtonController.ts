import { ButtonController } from "../ButtonController";

export class BcoinTradeButtonController extends ButtonController<BcoinTradeOptions> {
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
}
