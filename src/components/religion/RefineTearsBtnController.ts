export class RefineTearsBtnController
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
    return result;
  }

  getPrices(_model: ButtonModel): ResourcePrice[] {
    return [{ name: "tears", val: 10000 }];
  }

  getName(_model: ButtonModel): string {
    return $I("religion.refineTearsBtn.label");
  }

  getDescription(_model: ButtonModel): string {
    return $I("religion.refineTearsBtn.desc");
  }

  updateVisible(model: RefineTearsBtnModel): void {
    model.visible = Boolean(this.game.religion.getZU("blackPyramid")?.unlocked);
  }

  fetchModel(options: ButtonOptions): RefineTearsBtnModel {
    const model = super.fetchModel(options);
    model.fiveLink = this._newLink(model, 5);
    model.twentyFiveLink = this._newLink(model, 25);
    model.hundredLink = this._newLink(model, 100);
    return model;
  }

  getLinks(model: RefineTearsBtnModel): ButtonSegmentModel[] {
    return [model.hundredLink, model.twentyFiveLink, model.fiveLink];
  }

  _newLink(model: RefineTearsBtnModel, count: number): ButtonSegmentModel {
    const self = this;
    return {
      visible:
        this.game.opts.showNonApplicableButtons ||
        (this.game.resPool.get("sorrow").value <=
          this.game.resPool.get("sorrow").maxValue - count &&
          this.getCanAfford(model, count) >= count),
      title: "x" + count,
      handler: function (event) {
        self.buyItem(model, event, count);
      },
    };
  }

  getCanAfford(model: RefineTearsBtnModel, _count: number): number {
    return Math.floor(
      this.game.resPool.get(model.prices[0].name).value / model.prices[0].val,
    );
  }

  buyItem(
    model: RefineTearsBtnModel,
    event?: MouseEvent | KeyboardEvent,
    count?: number,
  ): BuyItemResult {
    if (!this.hasResources(model)) {
      return {
        itemBought: false,
        reason: "cannot-afford",
      };
    }
    if (!model.enabled) {
      // As far as I can tell, this shouldn't ever happen because being
      // unable to afford it is the only reason for it to be disabled.
      return {
        itemBought: false,
        reason: "not-enabled",
      };
    }
    if (
      this.game.resPool.get("sorrow").value >=
      this.game.resPool.get("sorrow").maxValue
    ) {
      // We can't refine because we're at the limit.
      this.game.msg($I("religion.refineTearsBtn.refine.msg.failure"));
      return {
        itemBought: false,
        reason: "already-bought",
      };
    }
    if (!event) {
      event = {} as MouseEvent;
    }
    let amtRefined = 0;
    const sorrowObj = this.game.resPool.get("sorrow");
    for (
      let batchSize = Number(
        count || (event.ctrlKey ? this.game.opts.batchSize : 1),
      );
      batchSize > 0 &&
      this.hasResources(model) &&
      sorrowObj.value < sorrowObj.maxValue;
      batchSize--
    ) {
      this.payPrice(model);
      this.refine();
      amtRefined++;
    }
    const priceCount = model.prices[0].val * amtRefined;
    const priceName = model.prices[0].name;
    const descriptiveStrings = [
      this.game.getDisplayValueExt(priceCount),
      this.game.resPool.get(priceName).title,
      this.game.getDisplayValueExt(amtRefined),
      sorrowObj.title,
    ];
    const undo = this.game.registerUndoChange();
    undo.addEvent(
      this.game.religion.id,
      {
        action: "refine",
        resFrom: priceName,
        resTo: sorrowObj.name,
        valFrom: priceCount,
        valTo: amtRefined,
      },
      $I("ui.undo.religion.refine", descriptiveStrings),
    );
    return {
      itemBought: true,
      reason: "paid-for",
    };
  }

  refine(): void {
    this.game.resPool.get("sorrow").value++; // resPool.update() force below maxValue
  }

  fetchExtendedModel(model: ButtonModel): void {
    super.fetchExtendedModel(model);
  }
}
