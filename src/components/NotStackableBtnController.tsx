import * as React from "react";

import { ButtonController } from "./ButtonController";
import WButtonLabel from "./WButtonLabel";

export abstract class NotStackableBtnController<
  O extends ButtonOptions,
  M extends ButtonModel<O> & { metadata: UpgradeBtnMetadata },
> extends ButtonController<O, M> {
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

  getFlavor(model: M): string {
    const flavor = model.metadata.flavor;
    return typeof flavor != "undefined" ? flavor : "";
  }

  getEffects(model: M): Record<string, number> | undefined {
    return model.metadata.effects;
  }

  getTotalEffects(model: M): Record<string, number> | undefined {
    return model.metadata.totalEffectsCached;
  }

  projectEffectValue(
    model: M,
    effectName: string,
    currentValue: number,
  ): number {
    const underlying = model.metadata;
    if (!underlying.updateEffects) {
      return currentValue;
    }

    const effects = underlying.effects as Record<string, number>;
    const metaName = underlying.name as string;
    underlying.on = (underlying.on ?? 0) + 1;
    underlying.updateEffects(underlying, this.game);
    this.game.calendar.cycleEffectsBasics(effects, metaName);
    const nextEffectValue = effects[effectName];
    underlying.on = (underlying.on ?? 0) - 1;
    underlying.updateEffects(underlying, this.game);
    this.game.calendar.cycleEffectsBasics(effects, metaName);

    if (!nextEffectValue) {
      return currentValue;
    }
    return (
      nextEffectValue * ((underlying.on ?? 0) + 1) -
      currentValue * (underlying.on ?? 0)
    );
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

    const upgrades = this.getUpgrades(model);
    if (upgrades) {
      this.game.upgrade(upgrades);
    }
  }

  getUnlocks(model: M): Record<string, MetaSignal[]> | undefined {
    return model.metadata.unlocks;
  }

  getUpgrades(model: M): Record<string, MetaSignal[]> | undefined {
    return model.metadata.upgrades;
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

  getLinks(model: M): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}
