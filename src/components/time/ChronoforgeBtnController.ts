/**
 * I wonder if we can get rid of such tremendous amounts of boilerplate code
 */

export class ChronoforgeBtnController
  extends com.nuclearunicorn.game.ui.BuildingStackableBtnController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  getMetadata(model: ChronoforgeBtnModel): ChronoforgeUpgradeMetadata {
    if (!model.metaCached) {
      model.metaCached = this.game.time.getCFU(model.options.id);
      if (model.metaCached.tooltipNameMobile) {
        model.tooltipNameMobile = true;
      }
    }
    return model.metaCached;
  }

  getType(): "chronoforge" {
    return "chronoforge";
  }

  getName(model: ChronoforgeBtnModel): string {
    const meta = model.metadata;
    const game = this.game;
    const label = super.getName(model);

    if (Number(meta.delayTicks) > 0) {
      // It's kind of a happy accident that delayTicks has one of 24 different
      // values & that there are 24 clock emoji.
      const timeStr = meta.isAutomationEnabled
        ? String.fromCodePoint(0x1f550 + (meta.delayTicks as number) - 1)
        : game.getDisplayValueExt(
            (meta.delayTicks as number) / game.ticksPerSecond,
            false /*prefix*/,
            false /*usePerTickHack*/,
            1 /*precision*/,
          ) + $I("unit.s");
      return timeStr + " " + label;
    }

    if (meta.heat) {
      return (
        label +
        '<div class="progress">[' +
        game.getDisplayValueExt(meta.heat) +
        "%]</div>"
      );
    }
    return label;
  }

  handleToggleAutomationLinkClick(model: ChronoforgeBtnModel): void {
    // specify game.upgrade for cronoforge upgrades
    const building = model.metadata;
    building.isAutomationEnabled = !building.isAutomationEnabled;
    this.game.upgrade({ chronoforge: [building.name] });
  }

  build(model: ChronoforgeBtnModel, opts: number): void {
    const counter = super.build(model, opts);
    if (!counter) {
      // Skip undo if nothing was built
      return;
    }

    const undo = this.game.registerUndoChange();
    undo.addEvent(
      this.game.time.id,
      {
        action: "buildCFU",
        metaId: model.metadata.name,
        val: counter,
      },
      $I("ui.undo.bld.build", [counter, model.metadata.label]),
    );
  }

  fetchModel(options: ChronoforgeBtnOptions): ChronoforgeBtnModel {
    return super.fetchModel(options);
  }

  fetchExtendedModel(model: ChronoforgeBtnModel): void {
    super.fetchExtendedModel(model);
  }

  getDescription(model: ChronoforgeBtnModel): string {
    return super.getDescription(model);
  }

  buyItem(model: ChronoforgeBtnModel, event?: Event): BuyItemResult {
    return super.buyItem(model, event);
  }

  getLinks(
    model: ChronoforgeBtnModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}

registerClass(
  "classes.ui.time.ChronoforgeBtnController",
  ChronoforgeBtnController,
);
