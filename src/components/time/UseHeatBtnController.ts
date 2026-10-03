type UseHeatPrices = { heat: number };

export class UseHeatBtnController
  extends com.nuclearunicorn.game.ui.ButtonController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  fetchExtendedModel(model: UseHeatBtnModel): void {
    super.fetchExtendedModel(model);
  }

  fetchModel(options: ButtonOptions): UseHeatBtnModel {
    const model = super.fetchModel(options) as UseHeatBtnModel;
    model.useAllLink = this._newLink(model, "all");
    const shatterYearBoost = this.game.getEffect("shatterYearBoost");
    if (shatterYearBoost) {
      model.customLink = this._newLink(model, shatterYearBoost); //Creates additional custom shatter link based on the effect
    }
    return model;
  }

  getLinks(
    model: UseHeatBtnModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    const links = [model.useAllLink];
    if (model.customLink) {
      links.push(model.customLink);
    }
    return links;
  }

  getName(_model: ButtonModel): string {
    return $I("time.use.heat");
  }

  getDescription(_model: ButtonModel): string {
    return $I("time.use.heat.desc");
  }

  private _newLink(
    model: UseHeatBtnModel,
    shatteredQuantity: number | "all",
  ): ButtonSegmentModel {
    // TODO(shoftee): the controller builds fully-formed link models with
    // click handlers (a view concern) inside fetchModel; split link-model
    // construction out of the controller.
    const self = this;
    let quantity: number;
    if (shatteredQuantity == "all") {
      //"all" means as many as we can afford, minimum of 2
      const furnace = this.game.time.getCFU(
        "blastFurnace",
      ) as ChronoforgeUpgradeMetadata;
      quantity = Math.max(2, Math.floor((furnace.heat as number) / 100));
    } else {
      quantity = shatteredQuantity;
    }

    let isVisible = true; //Always true if showNonApplicableButtons is true
    if (!this.game.opts.showNonApplicableButtons) {
      const prices = this.getPricesMultiple(model, quantity);
      const furnace = this.game.time.getCFU(
        "blastFurnace",
      ) as ChronoforgeUpgradeMetadata;
      isVisible = prices.heat <= (furnace.heat as number);
    }
    return {
      visible: isVisible,
      title: "x" + self.game.getDisplayValueExt(quantity),
      handler: function (_event) {
        self.doShatterAmt(model, quantity);
      },
    };
  }

  getPricesMultiple(
    _model: UseHeatBtnModel | null,
    amt: number,
  ): UseHeatPrices {
    return { heat: 100 * amt };
  }

  hasResources(
    model: UseHeatBtnModel,
    prices?: ResourcePrice[] | UseHeatPrices,
  ): boolean {
    const furnace = this.game.time.getCFU(
      "blastFurnace",
    ) as ChronoforgeUpgradeMetadata;
    if (!prices) {
      prices = this.getPricesMultiple(model, 1);
    }
    const heat = (prices as UseHeatPrices).heat;
    if (heat) {
      return (furnace.heat as number) >= heat;
    }
    return (furnace.heat as number) >= 100;
  }

  buyItem(
    model: UseHeatBtnModel,
    _event?: Event,
    _callback?: (result: BuyItemResult) => void,
  ): BuyItemResult {
    const amt = 1;
    const price = this.getPricesMultiple(model, amt);
    const furnace = this.game.time.getCFU(
      "blastFurnace",
    ) as ChronoforgeUpgradeMetadata;
    if ((furnace.heat as number) < price.heat) {
      return {
        itemBought: false,
        reason: "cannot-afford",
      };
    }
    if (!model.enabled) {
      return {
        itemBought: false,
        reason: "not-enabled",
      };
    }
    furnace.heat = (furnace.heat as number) - price.heat;
    this.doShatter(model, amt);
    return {
      itemBought: true /*itemBought*/,
      reason: "paid-for",
    };
  }

  doShatterAmt(model: UseHeatBtnModel, amt: number): void {
    if (!model.enabled) {
      return;
    }
    const price = this.getPricesMultiple(model, amt);
    const furnace = this.game.time.getCFU(
      "blastFurnace",
    ) as ChronoforgeUpgradeMetadata;
    if ((furnace.heat as number) >= price.heat) {
      furnace.heat = (furnace.heat as number) - price.heat;
      this.doShatter(model, amt);
    }
  }

  doShatter(_model: UseHeatBtnModel, amt: number): void {
    const game = this.game;
    const timeManager = game.time;
    //timeManager.shatter(amt);
    if (timeManager.testShatter == 1) {
      timeManager.shatterInGroupCycles(amt);
    }
    //else if(timeManager.testShatter == 2) {timeManager.shatterInCycles(amt);}
    //shatterInCycles is deprecated
    else {
      timeManager.shatter(amt);
    }
  }

  updateVisible(model: UseHeatBtnModel): void {
    model.visible = this.game.workshop.get("tachyonModerator")
      .researched as boolean;
  }
}
