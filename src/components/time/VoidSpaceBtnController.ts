export class VoidSpaceBtnController
  extends com.nuclearunicorn.game.ui.BuildingStackableBtnController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  getMetadata(model: VoidSpaceBtnModel): VoidspaceUpgradeMetadata {
    if (!model.metaCached) {
      model.metaCached = this.game.time.getVSU(model.options.id);
    }
    return model.metaCached;
  }

  getType(): "voidSpace" {
    return "voidSpace";
  }

  getName(model: VoidSpaceBtnModel): string {
    const meta = model.metadata;
    if (meta.name == "cryochambers" && meta.on != meta.val) {
      return (
        meta.label +
        " (" +
        (meta.on as number) +
        "/" +
        (meta.val as number) +
        ")"
      );
    } else {
      return super.getName(model);
    }
  }

  getPrices(model: VoidSpaceBtnModel): ResourcePrice[] {
    const prices = super.getPrices(model);
    if (model.metadata.name == "cryochambers") {
      for (let i = 0; i < prices.length; i++) {
        if (prices[i].name == "karma") {
          prices[i].val -=
            prices[i].val *
            this.game.getLimitedDR(
              0.01 * this.game.prestige.getBurnedParagonRatio(),
              1,
            );
        }
      }
    }
    return prices;
  }

  build(model: VoidSpaceBtnModel, opts: number): void {
    const counter = super.build(model, opts);
    if (!counter) {
      return; // Skip undo if nothing was built
    }
    const undo = this.game.registerUndoChange();
    undo.addEvent(
      this.game.time.id,
      {
        action: "buildVSU",
        metaId: model.metadata.name,
        val: counter,
      },
      $I("ui.undo.bld.build", [counter, model.metadata.label]),
    );
  }

  fetchModel(options: VoidSpaceBtnOptions): VoidSpaceBtnModel {
    return super.fetchModel(options);
  }

  fetchExtendedModel(model: VoidSpaceBtnModel): void {
    super.fetchExtendedModel(model);
  }

  getDescription(model: VoidSpaceBtnModel): string {
    return super.getDescription(model);
  }

  buyItem(model: VoidSpaceBtnModel, event?: Event): BuyItemResult {
    return super.buyItem(model, event);
  }

  getLinks(
    model: VoidSpaceBtnModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}

registerClass("classes.ui.time.VoidSpaceBtnController", VoidSpaceBtnController);
