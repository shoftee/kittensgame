export class FestivalButtonController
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

  fetchModel(options: ButtonOptions): FestivalBtnModel {
    const model = super.fetchModel(options) as FestivalBtnModel;
    model.x10Link = this._newLink(model, 10);
    model.x100Link = this._newLink(model, 100);
    model.handler = () => this.game.village.holdFestival(1);
    return model;
  }

  getLinks(
    model: FestivalBtnModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return [model.x100Link, model.x10Link];
  }

  getName(_model: ButtonModel): string {
    return $I("village.btn.festival");
  }

  getDescription(_model: ButtonModel): string {
    return $I("village.btn.festival.desc");
  }

  getPrices(_model: ButtonModel): ResourcePrice[] {
    return [
      { name: "manpower", val: 1500 },
      { name: "culture", val: 5000 },
      { name: "parchment", val: 2500 },
    ];
  }

  private _newLink(
    model: FestivalBtnModel,
    holdQuantity: number,
  ): ButtonSegmentModel {
    const self = this;
    return {
      title: "x" + holdQuantity,
      visible:
        Boolean(this.game.prestige.getPerk("carnivals")?.researched) &&
        (this.game.opts.showNonApplicableButtons ||
          this.hasMultipleResources(holdQuantity)),
      handler: function (btn, callback) {
        if (!self.hasMultipleResources(holdQuantity)) {
          callback?.({ itemBought: false, reason: "cannot-afford" });
          return;
        }
        self.game.village.holdFestival(holdQuantity);
        self.getPrices(model).forEach((price) => {
          self.game.resPool.addResEvent(price.name, -price.val * holdQuantity);
        });
        callback?.({ itemBought: true, reason: "paid-for" });
      },
    };
  }

  updateVisible(model: FestivalBtnModel): void {
    model.visible = this.game.science.get("drama").researched;
  }

  buyItem(model: FestivalBtnModel, event?: Event): BuyItemResult {
    return super.buyItem(model, event);
  }

  hasMultipleResources(amt: number): boolean {
    return this.getPrices({} as ButtonModel).every(
      (price) => this.game.resPool.get(price.name).value >= price.val * amt,
    );
  }
}
