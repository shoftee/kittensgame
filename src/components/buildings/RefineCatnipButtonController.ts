export class RefineCatnipButtonController
  extends com.nuclearunicorn.game.ui.ButtonController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  fetchModel(options: ButtonOptions): RefineCatnipBtnModel {
    const model = super.fetchModel(options) as RefineCatnipBtnModel;
    const self = this;
    const catnipVal = this.game.resPool.get("catnip").value;
    const catnipCost = model.prices[0].val;
    model.x100Link = {
      title: "x100",
      visible: catnipVal >= catnipCost * 100,
      handler: function (_btn) {
        self.handleX100Click(model);
      },
    };
    return model;
  }

  getLinks(
    model: RefineCatnipBtnModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return [model.x100Link];
  }

  handleX100Click(model: RefineCatnipBtnModel): void {
    const catnipVal = this.game.resPool.get("catnip").value;
    const catnipCost = model.prices[0].val;

    if (catnipVal < 100 * catnipCost) {
      this.game.msg($I("craft.msg.notEnoughCatnip"));
      return;
    }

    this.game.resPool.addResEvent("catnip", -100 * catnipCost);

    const craftRatio = this.game.getResCraftRatio("wood");
    const craftAmt = 100 * (1 + craftRatio);
    const actualAmtGained = this.game.resPool.addResEvent("wood", craftAmt);
    const undo = this.game.registerUndoChange();
    const priceTimes100: Array<{ name: string; val: number }> = [];
    model.prices.forEach(function (priceLine) {
      priceTimes100.push({ name: priceLine.name, val: priceLine.val * 100 });
    });
    undo.addEvent(
      // This is a crafting event, so its undo should be with the crafting manager
      this.game.workshop.id,
      {
        metaId: "wood",
        resGainedAmt: actualAmtGained,
        resSpent: priceTimes100,
      },
      $I("ui.undo.workshop.craft", [
        this.game.getDisplayValueExt(actualAmtGained),
        this.game.resPool.get("wood").title,
      ]),
    );
  }

  fetchExtendedModel(model: ButtonModel): void {
    super.fetchExtendedModel(model);
  }

  getDescription(model: ButtonModel): string {
    return super.getDescription(model);
  }

  buyItem(model: ButtonModel, event?: Event): BuyItemResult {
    return super.buyItem(model, event);
  }
}
