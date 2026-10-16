import * as React from "react";

import { MetadataBtnController } from "../MetadataBtnController";
import { ButtonTooltipController } from "../../tooltips/ButtonTooltipController";
import { MetadataTooltipController } from "../../tooltips/MetadataTooltipController";
import WButtonLabel from "../WButtonLabel";

export class ChallengeBtnController extends MetadataBtnController<
  ChallengeBtnOptions,
  Challenge,
  ChallengeBtnModel
> {
  protected createTooltipController(): ButtonTooltipController {
    // When the player holds the SHIFT key, it'll multiply
    // Challenge effects by number of times completed.
    return new MetadataTooltipController({ multiplyEffects: true });
  }

  getMetadata(model: ChallengeBtnModel): Challenge {
    if (!model.metaCached) {
      model.metaCached = this.game.challenges.getChallenge(model.options.id);
    }
    return model.metaCached;
  }

  getDescription(model: ChallengeBtnModel): string {
    if (model.metadata.name == "ironWill") {
      // Show the "your game will be reset" bit for Iron Will only
      const msgChronosphere =
        (this.game.bld.get("chronosphere")?.val ?? 0) > 0
          ? $I("challendge.btn.chronosphere.with.ironWill.desc")
          : "";
      return (
        super.getDescription(model) +
        $I("challendge.btn.desc", [model.metadata.effectDesc, msgChronosphere])
      );
    }
    return (
      super.getDescription(model) +
      $I("challendge.btn.desc.new", [model.metadata.effectDesc])
    );
  }

  getName(model: ChallengeBtnModel): React.ReactNode {
    const meta = model.metadata;

    const state = meta.active
      ? $I("challendge.btn.active")
      : meta.researched
        ? $I("challendge.btn.complete")
        : "";

    return (
      <>
        {state ? (
          <>
            <WButtonLabel text={meta.label} />
            <div>({state})</div>
          </>
        ) : (
          meta.label
        )}
        {meta.pending ? <div>({$I("challendge.pending")})</div> : null}
        {meta.on ? <div>({meta.on})</div> : null}
      </>
    );
  }

  getPrices(_model: ChallengeBtnModel): ResourcePrice[] {
    return [];
  }

  buyItem(model: ChallengeBtnModel, _event?: Event): BuyItemResult {
    this.togglePending(model);
    return {
      itemBought: true,
      // It costs no resources to gather catnip, so we can't fail to buy it
      reason: "item-is-free",
    };
  }

  togglePending(model: ChallengeBtnModel): void {
    if (model.metadata.name == "ironWill") {
      this.game.challenges.applyPending(true /*isIronWillPending*/);
      return;
    }
    model.metadata.pending = !model.metadata.pending;
  }

  updateVisible(model: ChallengeBtnModel): void {
    model.visible = model.metadata.unlocked;
  }

  updateEnabled(model: ChallengeBtnModel): void {
    model.enabled = true;
  }
}

type ChallengeBtnModel = MetadataButtonModel<ChallengeBtnOptions, Challenge>;
