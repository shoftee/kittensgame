export class ZigguratBtnController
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

  getType(): "zigguratUpgrades" {
    return "zigguratUpgrades";
  }

  getMetadata(model: ZigguratBtnModel): ZigguratBtnMetadata {
    if (!model.metaCached) {
      model.metaCached = this.game.religion.getZU(
        model.options.id,
      ) as ZigguratBtnMetadata;
    }
    return model.metaCached;
  }

  getName(model: ZigguratBtnModel): string {
    const meta = model.metadata;
    if (meta.name == "marker" && Number(meta.val) > 0) {
      const progress = this.game.toDisplayPercentage(
        this.game.religion.corruption,
        0,
        true,
      );
      return meta.label + " [" + progress + "%] (" + meta.val + ")";
    } else {
      return super.getName(model);
    }
  }

  // zigguratIvoryPriceRatio applies an additive modifier to the price ratio, but only for ivory
  getPrices(model: ZigguratBtnModel): ResourcePrice[] {
    const meta = model.metadata;
    const ratio = meta.priceRatio || 1;
    const ivoryRatio = Math.max(
      ratio + this.game.getEffect("zigguratIvoryPriceRatio"),
      1,
    );
    const prices = [];
    const pricesDiscount = this.game.getLimitedDR(
      this.game.getEffect(meta.name + "CostReduction"),
      1,
    );
    const priceModifier = 1 - pricesDiscount;

    for (let i = 0; i < meta.prices.length; i++) {
      let resPriceDiscount = this.game.getEffect(
        meta.prices[i].name + "CostReduction",
      );
      resPriceDiscount = this.game.getLimitedDR(resPriceDiscount, 1);
      const resPriceModifier = 1 - resPriceDiscount;
      const ratioToUse = meta.prices[i].name == "ivory" ? ivoryRatio : ratio;

      prices.push({
        val:
          meta.prices[i].val *
          Math.pow(ratioToUse, Number(meta.val)) *
          resPriceModifier *
          priceModifier,
        name: meta.prices[i].name,
      });
    }
    return prices;
  }

  build(model: ZigguratBtnModel, opts: number): void {
    const counter = super.build(model, opts);
    if (!counter) {
      return; // Skip undo if nothing was built
    }
    const undo = this.game.registerUndoChange();
    undo.addEvent(
      this.game.religion.id,
      {
        action: "buildZU",
        metaId: model.metadata.name,
        val: counter,
      },
      $I("ui.undo.bld.build", [counter, model.metadata.label]),
    );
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
  "com.nuclearunicorn.game.ui.ZigguratBtnController",
  ZigguratBtnController,
);
