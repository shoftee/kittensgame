export class FixCryochamberBtnController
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

  buyItem(
    model: BuildingBtnModel,
    event?: MouseEvent | KeyboardEvent,
  ): BuyItemResult {
    if (this.game.time.getVSU("usedCryochambers").val == 0) {
      return {
        itemBought: false,
        reason: "already-bought",
      };
    }
    if (!model.visible) {
      return {
        itemBought: false,
        reason: "not-unlocked",
      };
    }
    if (!this.hasResources(model)) {
      return {
        itemBought: false,
        reason: "cannot-afford",
      };
    }

    if (!event) {
      event = {} as MouseEvent;
    }
    const isBuyAll = event && event.shiftKey;
    let fixCount = isBuyAll // Represents how many we *intend* to fix
      ? 1000
      : event.ctrlKey || event.metaKey /*osx tears*/
        ? this.game.opts.batchSize || 10
        : 1;
    fixCount = Math.min(
      fixCount,
      this.game.time.getVSU("usedCryochambers").val as number,
    );

    let numFixed = 0; //Count the amount we actually fixed
    for (let i = 0; i < fixCount && this.hasResources(model); ++i) {
      this.payPrice(model);
      if (this.doFixCryochamber(model)) {
        numFixed++;
      }
    }

    if (numFixed) {
      const undo = this.game.registerUndoChange();
      undo.addEvent(
        this.game.time.id,
        {
          action: "fixCryochamber",
          metaId: "usedCryochambers", //Just in case a future dev wants to add multiple types of Cryochambers
          val: numFixed,
        },
        numFixed == 1
          ? $I("ui.undo.fix.one.cryochamber")
          : $I("ui.undo.fix.many.cryochambers", [numFixed]),
      );
      const cry = this.game.time.getVSU("cryochambers");
      if (cry.calculateEffects) {
        cry.calculateEffects(cry, this.game);
      }
      return {
        itemBought: true,
        reason: "paid-for",
      };
    } else {
      return {
        itemBought: false,
        reason: "not-enabled",
      };
    }
  }

  doFixCryochamber(_model: BuildingBtnModel): boolean {
    const cry = this.game.time.getVSU("cryochambers");
    const usedCry = this.game.time.getVSU("usedCryochambers");
    if (this.game.workshop.get("chronoforge").researched && usedCry.val) {
      usedCry.val = (usedCry.val as number) - 1;
      usedCry.on = (usedCry.on as number) - 1;
      cry.val = (cry.val as number) + 1;
      cry.on = (cry.on as number) + 1;
      if (!usedCry.on) {
        usedCry.unlocked = false;
      }
      return true;
    }
    return false;
  }

  /**
   * @param amountToFix number How many Cryochambers to turn back into Used Cryochambers
   * @return number of Cryochambers actually fixed.
   */
  undoFixCryochambers(amountToFix: number): number {
    const cry = this.game.time.getVSU("cryochambers");
    const usedCry = this.game.time.getVSU("usedCryochambers");
    amountToFix = Math.min(cry.val as number, amountToFix);
    usedCry.val = (usedCry.val as number) + amountToFix;
    usedCry.on = (usedCry.on as number) + amountToFix;
    usedCry.unlocked = true;
    cry.val = (cry.val as number) - amountToFix;
    cry.on = (cry.on as number) - amountToFix;
    return amountToFix;
  }

  updateVisible(model: BuildingBtnModel): void {
    model.visible = (this.game.workshop.get("chronoforge").researched &&
      this.game.time.getVSU("usedCryochambers").val != 0) as boolean;
  }

  getName(_model: BuildingBtnModel): string {
    return $I("time.fixCryochambers.label");
  }

  getDescription(_model: BuildingBtnModel): string {
    return $I("time.fixCryochambers.desc");
  }

  getPrices(model: BuildingBtnModel): ResourcePrice[] {
    if (!model.prices) {
      //Initialize model.prices if it hasn't been initialized already.
      model.prices = this.game.time.getVSU("usedCryochambers")
        .fixPrices as ResourcePrice[];
    }
    return model.prices;
  }

  fetchModel(options: ButtonOptions): BuildingBtnModel {
    return super.fetchModel(options);
  }

  fetchExtendedModel(model: BuildingBtnModel): void {
    super.fetchExtendedModel(model);
  }

  getLinks(
    model: BuildingBtnModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}

registerClass(
  "classes.ui.time.FixCryochamberBtnController",
  FixCryochamberBtnController,
);
