import * as React from "react";

import { BuildingStackableBtnController } from "../BuildingStackableBtnController";

/**
 * I wonder if we can get rid of such tremendous amounts of boilerplate code
 */

export class ChronoforgeBtnController extends BuildingStackableBtnController<
  ChronoforgeBtnModel,
  ChronoforgeUpgradeMetadata
> {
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

  getMetaChangedEvent(): string {
    return "time/chronoforgeUpgradeChanged";
  }

  getName(model: ChronoforgeBtnModel): React.ReactNode {
    const meta = model.metadata;
    const game = this.game;
    const label = super.getName(model);
    const delayTicks = meta.delayTicks ?? 0;

    if (delayTicks > 0) {
      // It's kind of a happy accident that delayTicks has one of 24 different
      // values & that there are 24 clock emoji.
      const timeStr = meta.isAutomationEnabled
        ? String.fromCodePoint(0x1f550 + delayTicks - 1)
        : game.getDisplayValueExt(
            delayTicks / game.ticksPerSecond,
            false /*prefix*/,
            false /*usePerTickHack*/,
            1 /*precision*/,
          ) + $I("unit.s");
      return (
        <>
          {timeStr} {label}
        </>
      );
    }

    if (meta.heat) {
      return (
        <>
          {label}
          <div className="progress">
            [{game.getDisplayValueExt(meta.heat)}%]
          </div>
        </>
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

  build(model: ChronoforgeBtnModel, opts: number): number {
    const counter = super.build(model, opts);
    if (!counter) {
      // Skip undo if nothing was built
      return 0;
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
    return counter;
  }
}

registerClass(
  "classes.ui.time.ChronoforgeBtnController",
  ChronoforgeBtnController,
);
