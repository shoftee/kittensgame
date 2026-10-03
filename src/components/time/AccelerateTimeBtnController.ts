export class AccelerateTimeBtnController
  extends com.nuclearunicorn.game.ui.ButtonController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  fetchModel(options: ButtonOptions): AccelerateTimeBtnModel {
    const model = super.fetchModel(options) as AccelerateTimeBtnModel;
    const self = this;
    model.toggle = {
      title: this.game.time.isAccelerated
        ? $I("btn.on.minor")
        : $I("btn.off.minor"),
      tooltip: this.game.time.isAccelerated
        ? $I("time.AccelerateTimeBtn.tooltip.accelerated")
        : $I("time.AccelerateTimeBtn.tooltip.normal"),
      cssClass: this.game.time.isAccelerated ? "fugit-on" : "fugit-off",
      handler: function (_btn) {
        self.buyItem(null, null);
      },
    };
    return model;
  }

  getLinks(
    model: AccelerateTimeBtnModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return [model.toggle];
  }

  getName(_model: ButtonModel): string {
    return $I("time.AccelerateTimeBtn.label");
  }

  getDescription(_model: ButtonModel): string {
    return $I("time.AccelerateTimeBtn.desc");
  }

  buyItem(_model?: ButtonModel | null, _event?: Event | null): BuyItemResult {
    const self = this;
    if (self.game.resPool.get("temporalFlux").value <= 0) {
      self.game.time.isAccelerated = false;
      self.game.resPool.get("temporalFlux").value = 0;
    } else {
      self.game.time.isAccelerated = !self.game.time.isAccelerated;
    }
    return {
      itemBought: true,
      reason:
        "item-is-free" /*It costs flux, but you can still toggle it freely*/,
    };
  }

  fetchExtendedModel(model: AccelerateTimeBtnModel): void {
    super.fetchExtendedModel(model);
  }
}
