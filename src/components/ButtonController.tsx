import * as React from "react";
import WButtonLabel from "./WButtonLabel";
import { ButtonTooltipController } from "../tooltips/ButtonTooltipController";

type PriceSource = ResourcePrice & { baseVal?: number };

export class ButtonController<
  O extends ButtonOptions = ButtonOptions,
  M extends ButtonModel<O> = ButtonModel<O>,
> {
  game: GamePage;
  controllerOpts: ButtonControllerOpts;
  private tooltipController: ButtonTooltipController | null = null;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    this.game = game;
    if (!this.game) {
      throw new Error("The game instance must be defined for the controller");
    }
    this.controllerOpts = controllerOpts || {};
  }

  getTooltipController(): ButtonTooltipController {
    if (!this.tooltipController) {
      this.tooltipController = this.createTooltipController();
    }
    return this.tooltipController;
  }

  protected createTooltipController(): ButtonTooltipController {
    return new ButtonTooltipController(this);
  }

  fetchModel(options: O): M {
    const model = this.initModel(options);
    model.name = this.getName(model);
    model.type = this.getType(model);
    model.description = this.getDescription(model);
    model.prices = this.getPrices(model);
    model.priceRatio = options.priceRatio;
    model.handler = options.handler;
    model.twoRow = options.twoRow;

    this.updateEnabled(model);
    this.updateVisible(model);

    return model;
  }

  initModel(options: O): M {
    const mdl = this.defaults();
    mdl.options = options;
    mdl.isInQueue = Boolean(options.isInQueue);
    return mdl;
  }

  defaults(): M {
    return {
      name: "",
      description: "",
      type: "",
      visible: true,
      enabled: true,
      handler: null,
      prices: null,
      priceRatio: null,
      twoRow: null,
      refundPercentage: 0.5,

      simplePrices: true,
      hasResourceHover: false,
      tooltipName: false,
      highlightUnavailable: false,
      resourceIsLimited: false,
      multiplyEffects: false,

      isInQueue: false,
    } as unknown as M;
  }

  getLinks(_model: M): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return [];
  }

  getFlavor(_model: M): string | undefined {
    return undefined;
  }

  getEffects(_model: M): Record<string, number> | undefined {
    return undefined;
  }

  getTotalEffects(_model: M): Record<string, number> | undefined {
    return undefined;
  }

  projectEffectValue(
    _model: M,
    _effectName: string,
    currentValue: number,
  ): number {
    return currentValue;
  }

  createPriceLineModel(model: M, price: PriceSource): PriceLineModel {
    return this._createPriceLineModel(price, model.simplePrices);
  }

  hasResources(model: M, prices?: ResourcePrice[]): boolean {
    if (!prices) {
      prices = this.getPrices(model);
    }

    return this.game.resPool.hasRes(prices);
  }

  updateEnabled(model: M): void {
    model.enabled = this.hasResources(model, model.prices);
    model.highlightUnavailable = this.game.opts.highlightUnavailable;

    if (!this.game.opts.highlightUnavailable) {
      return;
    }

    const limited = this.game.resPool.isStorageLimited(model.prices);

    model.resourceIsLimited = limited;
  }

  updateVisible(model: M): void {
    if (this.controllerOpts && this.controllerOpts.updateVisible) {
      this.controllerOpts.updateVisible.apply(this, [model]);
    }
  }

  getPrices(model: M): ResourcePrice[] {
    return model.options.prices || [];
  }

  getName(model: M): React.ReactNode {
    if (this.controllerOpts.getName) {
      return this.controllerOpts.getName.apply(this, [model]);
    }
    return <WButtonLabel text={model.options.name} />;
  }

  getDescription(model: M): string | undefined {
    return model.options.description;
  }

  getType(model: M): string {
    return model.options.type ?? "";
  }

  payPrice(model: M): void {
    this.game.resPool.payPrices(model.prices);
    model.prices = this.getPrices(model);
  }

  clickHandler(model: M, event: Event): void {
    model.handler?.(model, event);
  }

  buyItem(model: M, event?: Event): BuyItemResult {
    if (this.game.isReadOnly()) {
      return {
        itemBought: false,
        reason: "read-only",
      };
    }
    if (!this.hasResources(model)) {
      return {
        itemBought: false,
        reason: "cannot-afford",
      };
    }
    if (!model.enabled) {
      return {
        itemBought: false,
        reason: "not-enabled",
      };
    }
    if (!event) {
      event = {} as Event;
    }

    this.clickHandler(model, event);
    this.payPrice(model);

    if (model.priceRatio) {
      const prices = this.getPrices(model);
      for (let i = 0; i < prices.length; i++) {
        prices[i].val *= model.priceRatio;
      }
      this.game.render();
    }

    return {
      itemBought: true,
      reason: model.prices && model.prices.length ? "paid-for" : "item-is-free",
    };
  }

  _createPriceLineModel(
    price: PriceSource,
    simplePrices?: boolean,
    indent?: number,
  ): PriceLineModel {
    const res = this.game.resPool.get(price.name);
    const hasRes = res.value >= price.val;

    let hasLimitIssue = !!(
      res.maxValue &&
      ((price.val > res.maxValue && !indent) ||
        (price.baseVal as number) > res.maxValue)
    );
    if (price.val == Infinity && !indent) {
      hasLimitIssue = true;
    }
    const asterisk = hasLimitIssue ? "*" : "";

    let displayValue =
      hasRes || simplePrices
        ? this.game.getDisplayValueExt(price.val)
        : this.game.getDisplayValueExt(res.value) +
          " / " +
          this.game.getDisplayValueExt(price.val) +
          asterisk;
    const resPerTick = this.game.getResourcePerTick(res.name, true);
    let eta = 0;
    if (!hasRes && resPerTick > 0 && !simplePrices) {
      eta =
        (price.val - res.value) /
        (resPerTick * this.game.getTicksPerSecondUI());
      if (eta >= 1) {
        displayValue += " (" + this.game.toDisplaySeconds(eta) + ")";
      }
    }

    if (!indent) {
      indent = 0;
    }

    const result: PriceLineModel = {
      title: res.title || res.name,
      name: price.name,
      val: price.val,
      hasResources: hasRes,
      displayValue: displayValue,
      indent: indent,
      eta: eta,
      hasLimitIssue: hasLimitIssue,
    };

    if (!hasRes && res.craftable && !simplePrices && res.name != "wood") {
      const craft = this.game.workshop.getCraft(res.name as CraftName);
      const diff = price.val - res.value;

      if (craft.unlocked && isFinite(diff)) {
        const craftRatio = this.game.getResCraftRatio(res.name);
        result.title = "+ " + result.title;
        const children: PriceLineModel[] = [];
        result.children = children;

        const components = this.game.workshop.getCraftPrice(craft);
        for (const j in components) {
          let val = Math.ceil((components[j].val * diff) / (1 + craftRatio));
          const remainder = val % components[j].val;
          if (remainder != 0 && isFinite(remainder)) {
            val += components[j].val - remainder;
          }

          const comp: PriceSource = {
            name: components[j].name,
            val: val,
            baseVal: components[j].val,
          };

          const compResult = this._createPriceLineModel(
            comp,
            simplePrices,
            indent + 1,
          );
          children.push(compResult);
        }
      }
    }

    return result;
  }

  fetchExtendedModel(model: M): void {
    model.priceModels = this._buildPriceModels(model);
    model.flavor = this.getFlavor(model);
    this.updateEffectModels(model);
  }

  _buildPriceModels(model: M): PriceLineModel[] {
    const prices = model.prices;
    const priceModels = [];

    if (prices) {
      for (let i = 0; i < prices.length; i++) {
        const price = prices[i];
        priceModels.push(this.createPriceLineModel(model, price));
      }
    }
    return priceModels;
  }

  updateEffectModels(model: M): void {
    const effectsList = this.getEffects(model);
    model.effectModels = [];
    if (!effectsList || Object.keys(effectsList).length === 0) {
      return;
    }

    let displayEffects = effectsList;
    const isEffectMultiplierEnabled =
      model.multiplyEffects && this.game.ui.isEffectMultiplierEnabled();
    if (isEffectMultiplierEnabled) {
      displayEffects = this.getTotalEffects(model) || effectsList;
    }
    for (const effectName in effectsList) {
      const effectMeta = this.game.getEffectMeta(effectName);
      let effectValue = displayEffects[effectName];
      if (
        !isEffectMultiplierEnabled &&
        effectMeta.calculation !== "nonProportional"
      ) {
        effectValue = this.projectEffectValue(model, effectName, effectValue);
      }

      const displayParams = this.game.getEffectDisplayParams(
        effectName,
        effectValue,
        false,
      );

      if (displayParams) {
        model.effectModels.push(displayParams);
      }
    }
  }
}
