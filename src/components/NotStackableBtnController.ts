export class NotStackableBtnController<
  O extends ButtonOptions,
  M extends ButtonModel<O> & { metadata: UpgradeBtnMetadata },
>
  extends com.nuclearunicorn.game.ui.ButtonController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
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

  getNextEffectValue(model: M, effectName: string): number | undefined {
    const underlying = model.metadata;
    if (!underlying.updateEffects) {
      return undefined;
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
    return nextEffectValue;
  }

  updateVisible(model: M): void {
    model.visible = model.metadata.unlocked || this.game.devMode;
  }

  getName(model: M): string {
    const meta = model.metadata;
    const label =
      '<div class="label"><span class="label-content">' +
      meta.label +
      "</span></div>";
    if (meta.researched) {
      return label + "<div>" + $I("btn.complete.capital") + "</div>";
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

    if (meta.unlocks) {
      this.game.unlock(meta.unlocks);
    }

    if (meta.upgrades) {
      this.game.upgrade(meta.upgrades);
    }
  }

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

  fetchExtendedModel(model: M): void {
    super.fetchExtendedModel(model);
  }

  getLinks(model: M): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}
