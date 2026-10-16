import * as React from "react";

import BuildingData from "../../data/building-data";
import { BuildingStackableBtnController } from "../BuildingStackableBtnController";
import { ButtonTooltipController } from "../../tooltips/ButtonTooltipController";
import { BuildingModernTooltipController } from "../../tooltips/BuildingModernTooltipController";

export class BuildingBtnModernController extends BuildingStackableBtnController<
  BuildingBtnModernModel,
  Building
> {
  protected createTooltipController(): ButtonTooltipController {
    return new BuildingModernTooltipController();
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

  getLabel(model: BuildingBtnModernModel): string | undefined {
    return BuildingData.getLabel(model.metadata.name, model.metadata.stage);
  }

  getDescription(model: BuildingBtnModernModel): string | undefined {
    return BuildingData.getDescription(
      model.metadata.name,
      model.metadata.stage,
      this.game,
    );
  }

  getName(model: BuildingBtnModernModel): React.ReactNode {
    const meta = model.metadata;
    if (meta.name == "magneto" && meta.getPhantomMagnetos) {
      const phantoms = meta.getPhantomMagnetos(meta, this.game);
      if (phantoms) {
        return `${this.getLabel(model)} (${meta.on}+${phantoms}/${meta.val})`;
      }
    }

    const sim = this.game.village.sim;
    const showProgress =
      meta.name == "hut" && sim.nextKittenProgress && sim.maxKittens <= 10;
    const label = super.getName(model);
    const suffixed = showProgress ? (
      <>
        {label} [{(sim.nextKittenProgress * 100).toFixed()}%]
      </>
    ) : (
      label
    );

    if (meta.almostLimited) {
      return <>* {suffixed} *</>;
    }
    return suffixed;
  }

  getPrices(model: BuildingBtnModernModel): ResourcePrice[] {
    const prices = this.game.bld.getPricesWithAccessor(model.metaAccessor);
    return prices;
  }

  hasSellLink(_model: BuildingBtnModernModel): boolean {
    return !this.game.opts.hideSell;
  }

  build(model: BuildingBtnModernModel, opts: number): number {
    const counter = super.build(model, opts);
    if (!counter) {
      return 0; //Skip stats & undo if nothing was built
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
      $I("ui.undo.bld.build", [counter, this.getLabel(model)]),
    );
    return counter;
  }

  sell(event: Event, model: BuildingBtnModernModel): number {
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
        $I("ui.undo.bld.sell", [amtSold, this.getLabel(model)]),
      );
    }
    return amtSold;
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
}

registerClass(
  "classes.ui.btn.BuildingBtnModernController",
  BuildingBtnModernController,
);
