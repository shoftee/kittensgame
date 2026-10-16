import * as React from "react";
import WButtonLabel from "./WButtonLabel";
import { ButtonTooltipController } from "../tooltips/ButtonTooltipController";

export type PriceSource = ResourcePrice & { baseVal?: number };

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
}
