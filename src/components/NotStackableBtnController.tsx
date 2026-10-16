import * as React from "react";

import { ButtonController } from "./ButtonController";
import { ButtonTooltipController } from "../tooltips/ButtonTooltipController";
import { MetadataTooltipController } from "../tooltips/MetadataTooltipController";
import WButtonLabel from "./WButtonLabel";

export abstract class NotStackableBtnController<
  O extends ButtonOptions,
  M extends ButtonModel<O> & { metadata: UpgradeBtnMetadata },
> extends ButtonController<O, M> {
  protected createTooltipController(): ButtonTooltipController {
    return new MetadataTooltipController();
  }

  getDescription(model: M): string {
    const meta = model.metadata;
    const description =
      typeof meta.description != "undefined" ? meta.description : "";
    if (meta.effectDesc && meta.researched) {
      return description + "<br>" + $I("res.effect") + ": " + meta.effectDesc;
    } else {
      return description;
    }
  }

  updateVisible(model: M): void {
    model.visible = model.metadata.unlocked || this.game.devMode;
  }

  getLabel(model: M): string | undefined {
    return model.metadata.label;
  }

  getName(model: M): React.ReactNode {
    const meta = model.metadata;
    const label = <WButtonLabel text={this.getLabel(model)} />;
    if (meta.researched) {
      return (
        <>
          {label}
          <div>{$I("btn.complete.capital")}</div>
        </>
      );
    } else {
      return label;
    }
  }

  getPrices(model: M): ResourcePrice[] {
    return $.extend(true, [], model.metadata.prices); // Create a new array to keep original values
  }

  updateEnabled(model: M): void {
    super.updateEnabled(model);
    if (model.metadata.researched) {
      model.enabled = false;
    }
  }

  buyItem(model: M, _event?: Event, _callback?: unknown): BuyItemResult {
    if (this.game.isReadOnly()) {
      return {
        itemBought: false,
        reason: "read-only",
      };
    }
    const isInDevMode = this.game.devMode;
    if (model.metadata.researched && !isInDevMode) {
      return {
        itemBought: false,
        reason: "already-bought",
      };
    }
    if (!this.hasResources(model) && !isInDevMode) {
      return {
        itemBought: false,
        reason: "cannot-afford",
      };
    }
    //Else, we can buy it:
    this.payPrice(model);
    this.onPurchase(model);

    this.game.render();
    return {
      itemBought: true,
      reason: isInDevMode ? "dev-mode" : "paid-for",
    };
  }

  onPurchase(model: M): void {
    const meta = model.metadata;
    meta.researched = true;

    if (meta.handler) {
      meta.handler(this.game, meta);
    }

    const unlocks = this.getUnlocks(model);
    if (unlocks) {
      this.game.unlock(unlocks);
    }

    if (meta.upgrades) {
      this.game.upgrade(meta.upgrades);
    }
  }

  getUnlocks(model: M): Record<string, MetaSignal[]> | undefined {
    return model.metadata.unlocks;
  }

  abstract getMetadata(model: M): UpgradeBtnMetadata;

  initModel(options: O): M {
    const model = super.initModel(options);
    model.metadata = this.getMetadata(model);
    return model;
  }

  fetchModel(options: O): M {
    const model = super.fetchModel(options);
    model.hasResourceHover = true;
    return model;
  }
}
