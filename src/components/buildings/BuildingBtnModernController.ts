export class BuildingBtnModernController
  extends com.nuclearunicorn.game.ui.BuildingStackableBtnController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  getMetadata(
    model: BuildingBtnModel<BuildingBtnModernOptions>,
  ): Building | null {
    model.metaAccessor = this.game.bld.getBuildingExt(model.options.building);

    if (!model.metaAccessor) {
      console.warn(
        "Unable to get building metadata, invalid id or options:",
        model.options.building,
      );
      return null;
    }

    //let's not mess with meta accessor, it is a pain to deal with it
    const meta = model.metaAccessor.getMeta(),
      bld = this.game.bld.get(model.options.building);

    meta.unlockable = bld.unlockable;
    meta.unlocked = bld.unlocked;

    meta.on = bld.on;
    meta.val = bld.val || bld.on;

    //TODO: this becomes problematic

    return meta;
  }

  getName(model: BuildingBtnModernModel): string {
    const meta = model.metadata;
    if (meta.name == "magneto" && meta.getPhantomMagnetos) {
      const phantoms = meta.getPhantomMagnetos(meta, this.game);
      if (phantoms) {
        return (
          (meta.label as string) +
          " (" +
          meta.on +
          "+" +
          phantoms +
          "/" +
          meta.val +
          ")"
        );
      }
    }

    let name = super.getName(model);

    const sim = this.game.village.sim;
    if (meta.name == "hut" && sim.nextKittenProgress && sim.maxKittens <= 10) {
      name += " [" + (sim.nextKittenProgress * 100).toFixed() + "%]";
    }
    if (meta.almostLimited) {
      name = "* " + name + " *";
    }
    return name;
  }

  getPrices(model: BuildingBtnModernModel): ResourcePrice[] {
    const prices = this.game.bld.getPricesWithAccessor(model.metaAccessor);
    return prices;
  }

  hasSellLink(_model: BuildingBtnModernModel): boolean {
    return !this.game.opts.hideSell;
  }

  build(model: BuildingBtnModernModel, opts: number): void {
    const counter = super.build(model, opts);
    if (!counter) {
      return; //Skip stats & undo if nothing was built
    }

    //update stats
    (this.game.stats.getStat("buildingsConstructed") as Stat).val += counter;
    this.game.telemetry.logEvent("building", {
      name: model.options.building,
      val: counter,
    });
    const undo = this.game.registerUndoChange();
    undo.addEvent(
      this.game.bld.id,
      {
        action: "build",
        metaId: model.options.building,
        val: counter,
      },
      $I("ui.undo.bld.build", [counter, model.metadata.label]),
    );
  }

  sell(event: Event, model: BuildingBtnModernModel): void {
    const amtSold = super.sell(event, model);

    if (amtSold > 0) {
      const undo = this.game.registerUndoChange();
      undo.addEvent(
        this.game.bld.id,
        {
          action: "sell",
          metaId: model.metadata.name,
          val: amtSold,
        },
        $I("ui.undo.bld.sell", [amtSold, model.metadata.label]),
      );
    }
  }

  decrementValue(model: BuildingBtnModernModel): void {
    super.decrementValue(model);
    model.metaAccessor.set("val", model.metadata.val);
    model.metaAccessor.set("on", model.metadata.on);
  }

  incrementValue(model: BuildingBtnModernModel): void {
    super.incrementValue(model);
    model.metaAccessor.set("val", model.metadata.val);
    model.metaAccessor.set("on", model.metadata.on);
  }

  /** Refunds `end` units without requiring the sell link (core.js:1429). */
  sellInternal(
    model: BuildingBtnModernModel,
    end: number,
    requireSellLink: boolean,
  ): number {
    return super.sellInternal(model, end, requireSellLink);
  }

  fetchModel(options: BuildingBtnModernOptions): BuildingBtnModernModel {
    return super.fetchModel(options);
  }

  fetchExtendedModel(model: BuildingBtnModernModel): void {
    super.fetchExtendedModel(model);
  }

  getDescription(model: BuildingBtnModernModel): string {
    return super.getDescription(model);
  }

  buyItem(model: BuildingBtnModernModel, event?: Event): BuyItemResult {
    return super.buyItem(model, event);
  }

  getLinks(
    model: BuildingBtnModernModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}

registerClass(
  "classes.ui.btn.BuildingBtnModernController",
  BuildingBtnModernController,
);
