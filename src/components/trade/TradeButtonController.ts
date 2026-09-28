export class TradeButtonController
  extends com.nuclearunicorn.game.ui.ButtonController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  defaults(): ButtonModel {
    const result = super.defaults();
    result.hasResourceHover = true;
    result.simplePrices = false;
    return result;
  }

  getName(_model: ButtonModel): string {
    return $I("trade.send.caravan");
  }

  getDescription(_model: ButtonModel): string {
    return $I("trade.send.caravan.desc");
  }

  getPrices(model: TradeBtnModel): ResourcePrice[] {
    const race = model.options.race;
    const tradeVolume = this.game.diplomacy.getTradeVolume();
    return [
      { name: "manpower", val: this.game.diplomacy.getManpowerCost() },
      { name: "gold", val: this.game.diplomacy.getGoldCost() },
      ...race.buys.map((b) => ({
        name: b.name,
        val: b.val * tradeVolume,
      })),
    ];
  }

  clickHandler(model: TradeBtnModel, _event?: Event): void {
    this.game.diplomacy.trade(model.options.race);
  }

  fetchModel(options: ButtonOptions & { race: Race }): TradeBtnModel {
    const model = super.fetchModel(options);
    model.allLink = this._newLink(model, 1, 1);
    model.halfLink = this._newLink(model, 2, 50);
    model.fifthLink = this._newLink(model, 5, 25);
    return model;
  }

  getLinks(model: TradeBtnModel): ButtonSegmentModel[] {
    return [model.allLink, model.halfLink, model.fifthLink];
  }

  _newLink(
    model: TradeBtnModel,
    divider: number,
    visibleAmt: number,
  ): ButtonSegmentModel {
    const race = model.options.race;
    const tradeMax = this.game.diplomacy.getMaxTradeAmt(race);
    const amt = tradeMax === undefined ? NaN : Math.floor(tradeMax / divider);
    const usePercentage =
      this.game.opts.usePercentageConsumptionValues === true;
    const showNonApplicable = this.game.opts.showNonApplicableButtons === true;
    const self = this;
    return {
      visible:
        divider == 1 ||
        showNonApplicable ||
        this.game.diplomacy.hasMultipleResources(race, visibleAmt),
      title:
        divider == 1
          ? $I("btn.all.minor")
          : usePercentage
            ? 100 / divider + "%"
            : "x" + this.game.diplomacy.getDisplayTradeValue(amt),
      tooltip:
        divider == 1 || usePercentage
          ? "x" + this.game.diplomacy.getDisplayTradeValue(amt)
          : 100 / divider + "%",
      handler: function () {
        if (divider == 1) {
          self.game.diplomacy.tradeAll(race);
          return;
        }
        self.game.diplomacy.tradeMultiple(race, amt);
      },
    };
  }

  fetchExtendedModel(model: ButtonModel): void {
    super.fetchExtendedModel(model);
  }

  buyItem(model: ButtonModel, event?: Event): BuyItemResult {
    return super.buyItem(model, event);
  }
}
