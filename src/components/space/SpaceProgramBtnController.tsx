import * as React from "react";

import { BuildingStackableBtnController } from "../BuildingStackableBtnController";
import { clone } from "../../clone";

export class SpaceProgramBtnController extends BuildingStackableBtnController<
  SpaceProgramBtnModel,
  SpaceUpgradeMetadata
> {
  protected getRecipeKey(model: SpaceProgramBtnModel): FulfillmentKey {
    return `program:${model.metadata.name}`;
  }

  getMetadata(model: SpaceProgramBtnModel): SpaceUpgradeMetadata {
    return this.game.space.getProgram(model.options.id);
  }

  getType(): "spaceMission" {
    return "spaceMission";
  }

  getMetaChangedEvent(): undefined {
    return undefined;
  }

  getPrices(model: SpaceProgramBtnModel): ResourcePrice[] {
    const prices = clone(model.metadata.prices);

    for (let i = 0; i < prices.length; i++) {
      if (prices[i].name == "oil") {
        const reductionRatio = this.game.getLimitedDR(
          this.game.getEffect("oilReductionRatio"),
          0.75,
        );
        prices[i].val *= 1 - reductionRatio;
      }
      if (prices[i].name == "manpower") {
        const reductionRatio = this.game.getLimitedDR(
          this.game.getEffect("catpowerReductionRatio"),
          0.75,
        );
        prices[i].val *= 1 - reductionRatio;
      }
    }

    if (
      this.game.challenges.isActive("blackSky") &&
      model.metadata.name == "orbitalLaunch"
    ) {
      for (let i = 0; i < prices.length; i++) {
        prices[i].val *= prices[i].name == "starchart" ? 0 : 11;
      }
    }

    return prices;
  }

  protected updateVisible(model: SpaceProgramBtnModel): void {
    const meta = model.metadata;
    if (meta.on && meta.noStackable && this.game.space.hideResearched) {
      model.visible = false;
      return;
    }
    model.visible = meta.unlocked;
  }

  protected updateEnabled(model: SpaceProgramBtnModel): void {
    const meta = model.metadata;
    if (meta.val != 0 && meta.on == 0) {
      // This checks for if the mission is "in progress"
      model.enabled = false;
      return;
    }
    super.updateEnabled(model);
  }

  getName(model: SpaceProgramBtnModel): React.ReactNode {
    const meta = model.metadata;

    if (meta.val == 0) {
      return meta.label;
    }

    const state =
      meta.on == 0
        ? $I("space.mission.inprogress")
        : $I("space.mission.complete");

    return (
      <>
        {meta.label} ({state})
      </>
    );
  }

  buyItem(model: SpaceProgramBtnModel, event?: Event): BuyItemResult {
    if (model.metadata.val == 0) {
      return super.buyItem(model, event);
    } else {
      return {
        itemBought: false,
        reason: "already-bought",
      };
    }
  }

  build(model: SpaceProgramBtnModel, maxBld: number): number {
    const counter = super.build(model, maxBld);
    model.metadata.on = 0;
    if (model.metadata.name == "rorschachMission") {
      model.metadata.on = 1;
      this.game.msg(
        $I("space.mission.rorschach.complete.log.msg"),
        "important",
      );
    }
    return counter;
  }
}

registerClass(
  "com.nuclearunicorn.game.ui.SpaceProgramBtnController",
  SpaceProgramBtnController,
);
