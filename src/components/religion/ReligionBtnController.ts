export class ReligionBtnController
  extends com.nuclearunicorn.game.ui.BuildingStackableBtnController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  defaults(): BuildingBtnModel {
    const result = super.defaults();
    result.tooltipName = false;
    return result;
  }

  getType(): "religion" {
    return "religion";
  }

  getMetadata(model: ReligionBtnModel): ReligionUpgradeMetadata {
    if (!model.metaCached) {
      model.metaCached = this.game.religion.getRU(model.options.id);
    }
    return model.metaCached;
  }

  hasSellLink(model: ReligionBtnModel): boolean {
    return (
      !this.game.opts.hideSell &&
      !model.metadata.noStackable &&
      Number(model.metadata.val) > 1
    );
  }

  getPrices(model: ReligionBtnModel): ResourcePrice[] {
    const defaultPrices = super.getPrices(model);
    for (let i = 0; i < defaultPrices.length; i++) {
      if (defaultPrices[i].name == "faith" || defaultPrices[i].name == "gold") {
        defaultPrices[i].val =
          defaultPrices[i].val *
          (1 + this.game.getEffect("religionUpgradesDiscount"));
      }
    }
    return this.game.village.getEffectLeader("wise", defaultPrices);
  }

  updateVisible(model: ReligionBtnModel): void {
    model.visible =
      Number(model.metadata.on) > 0 ||
      this.game.religion.faith >= model.metadata.faith;
  }

  build(model: ReligionBtnModel, opts: number): void {
    const counter = super.build(model, opts);
    if (!counter) {
      // Skip undo if nothing was built
      return;
    }
    const undo = this.game.registerUndoChange();
    undo.addEvent(
      this.game.religion.id,
      {
        action: "buildRU",
        metaId: model.metadata.name,
        val: counter,
      },
      $I("ui.undo.bld.build", [counter, model.metadata.label]),
    );
  }

  sell(event: Event, model: ReligionBtnModel): void {
    const amtSold = super.sell(event, model);

    if (amtSold > 0) {
      const undo = this.game.registerUndoChange();
      undo.addEvent(
        this.game.religion.id,
        {
          action: "sellRU",
          metaId: model.metadata.name,
          val: amtSold,
        },
        $I("ui.undo.bld.sell", [amtSold, model.metadata.label]),
      );
    }
  }

  fetchModel(options: ButtonOptions): BuildingBtnModel {
    return super.fetchModel(options);
  }

  fetchExtendedModel(model: BuildingBtnModel): void {
    super.fetchExtendedModel(model);
  }

  getDescription(model: BuildingBtnModel): string {
    return super.getDescription(model);
  }

  buyItem(model: BuildingBtnModel, event?: Event): BuyItemResult {
    return super.buyItem(model, event);
  }

  getLinks(
    model: BuildingBtnModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}

registerClass(
  "com.nuclearunicorn.game.ui.ReligionBtnController",
  ReligionBtnController,
);
