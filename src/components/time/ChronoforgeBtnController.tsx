import * as React from "react";

import { BuildingStackableBtnController } from "../BuildingStackableBtnController";

/**
 * I wonder if we can get rid of such tremendous amounts of boilerplate code
 */

export class ChronoforgeBtnController extends BuildingStackableBtnController<
  ChronoforgeBtnModel,
  ChronoforgeUpgradeMetadata
> {
  protected getRecipeKey(model: ChronoforgeBtnModel): FulfillmentKey {
    return `cfu:${model.metadata.name}`;
  }

  getMetadata(model: ChronoforgeBtnModel): ChronoforgeUpgradeMetadata {
    const meta = this.game.time.getCFU(model.options.id);
    if (meta.tooltipNameMobile) {
      model.tooltipNameMobile = true;
    }
    return meta;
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

  protected undoSystemId(): string {
    return this.game.time.id;
  }

  protected undoBuildAction(): string {
    return "buildCFU";
  }
}

registerClass(
  "classes.ui.time.ChronoforgeBtnController",
  ChronoforgeBtnController,
);
