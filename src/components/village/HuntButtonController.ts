export class HuntButtonController
  extends classes.village.ui.VillageButtonController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  fetchExtendedModel(model: ButtonModel): void {
    super.fetchExtendedModel(model);
  }

  getName(_model: ButtonModel): string {
    return $I("village.btn.hunters");
  }

  getDescription(_model: ButtonModel): string {
    return $I("village.btn.hunters.desc");
  }

  getPrices(_model: ButtonModel): ResourcePrice[] {
    return [
      {
        name: "manpower",
        val: 100 - this.game.getEffect("huntCatpowerDiscount"),
      },
    ];
  }

  fetchModel(options: ButtonOptions): HuntBtnModel {
    const model = super.fetchModel(options) as HuntBtnModel;
    const village = this.game.village;
    // We use bind(village) to ensure that the huntFraction functions work
    // properly.
    model.fifthLink = this._newLink(model, 5, village.huntFifth.bind(village));
    model.halfLink = this._newLink(model, 2, village.huntHalf.bind(village));
    model.allLink = this._newLink(model, 1, village.huntAll.bind(village));
    return model;
  }

  getLinks(
    model: HuntBtnModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return [model.allLink, model.halfLink, model.fifthLink];
  }

  private _newLink(
    _model: HuntBtnModel,
    divider: number,
    handlerFunc: () => void,
  ): ButtonSegmentModel {
    const squadsToSend = Math.floor(
      this.game.village.getMaxHuntAmt() / divider,
    );
    return {
      visible: this.game.opts.showNonApplicableButtons || squadsToSend > 1,
      title:
        divider == 1
          ? $I("btn.all.minor")
          : this.game.opts.usePercentageConsumptionValues
            ? 100 / divider + "%"
            : "x" + this.game.getDisplayValueExt(squadsToSend, null, false, 0),
      tooltip:
        divider == 1 || this.game.opts.usePercentageConsumptionValues
          ? "x" + this.game.getDisplayValueExt(squadsToSend, null, false, 0)
          : 100 / divider + "%",
      handler: handlerFunc,
    };
  }

  updateVisible(model: HuntBtnModel): void {
    model.visible =
      this.game.science.get("archery").researched &&
      !this.game.challenges.isActive("pacifism");
  }

  // Works with CTRL/SHIFT
  buyItem(
    model: HuntBtnModel,
    event?: MouseEvent | KeyboardEvent,
  ): BuyItemResult {
    const batchSize = this.game.opts.batchSize || 10;
    let squadCount = event?.shiftKey
      ? Infinity
      : event?.ctrlKey || event?.metaKey
        ? batchSize
        : 1;
    // Cap squadCount based on the resources the player ACTUALLY has right now.
    squadCount = Math.min(this.game.village.getMaxHuntAmt(), squadCount);

    if (squadCount < 1) {
      return {
        itemBought: false,
        reason: "cannot-afford",
      };
    }

    this.payPriceMultiple(model, squadCount);
    this.game.village.gainHuntRes(squadCount);
    return {
      itemBought: true,
      reason: "paid-for",
    };
  }

  /**
   * Very similar to the payPrice function except we can specify how many times to pay it.
   * @param model	The model for the item whose price we will pay
   * @param multiplier	number	All price values will be multiplied by this amount.
   */
  payPriceMultiple(model: HuntBtnModel, multiplier: number): void {
    const multiPrices = this.getPrices(model).map((price) => ({
      name: price.name,
      val: price.val * multiplier,
    }));
    this.game.resPool.payPrices(multiPrices);
  }
}
