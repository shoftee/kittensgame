// Ambient bare names for the ES modules parked on window by src/. The shared
// model shapes the classes and this file agree on are declared here, once.

/** One rendered price line; children are unrolled sub-components. */
interface PriceLineModel {
  title: string;
  displayValue: string;
  hasResources?: boolean;
  children?: (PriceLineModel & { indent: number })[];
}

/** The automation/pollution/limited flags the tooltip renders rows for. */
interface ButtonTooltipMetadata {
  isAutomationEnabled?: boolean;
  effects?: Record<string, number>;
  almostLimited?: boolean;
}

/** One rendered effect row in the tooltip's effects section. */
interface EffectModel {
  displayEffectName: string;
  displayEffectValue: string;
}

/** The model slice the tooltip builders render. */
interface ButtonTooltipModel {
  name: string;
  options?: unknown;
  tooltipName?: boolean;
  metadata?: ButtonTooltipMetadata;
  priceModels?: PriceLineModel[];
  effectModels?: EffectModel[];
  flavor?: string;
  refundPercentage: number;
  /** Options-level prices; isTemporary marks non-refundable ones. */
  prices?: (ResourcePrice & { isTemporary?: boolean })[];
}

/** The name/price node pair _renderPriceLine builds and returns. */
interface PriceLineNodes {
  name: HTMLElement;
  price: HTMLElement;
}

/** The controller surface getTooltipHTML consumes. */
interface TooltipController {
  fetchModel(options: unknown): ButtonTooltipModel;
  fetchExtendedModel(model: ButtonTooltipModel): void;
  getDescription(model: ButtonTooltipModel): string;
  game: GamePage;
}

declare var UIUtils: {
  attachTooltip(
    game: GamePage,
    container: HTMLElement,
    topPosition?: number,
    leftPosition?: number,
    htmlProvider?: () => string,
  ): void;
  hideTooltip(game: GamePage): void;
};

declare var ButtonModernHelper: {
  getSellTooltip(game: GamePage, model: ButtonTooltipModel): string;
  getTooltipHTML(
    controller: TooltipController,
    model: ButtonTooltipModel,
  ): string;
  renderPrices(tooltip: HTMLElement, model: ButtonTooltipModel): void;
  _renderPriceLine(tooltip: HTMLElement, price: PriceLineModel): PriceLineNodes;
  renderEffects(
    tooltip: HTMLElement,
    effects: EffectModel[],
    hideTitle?: boolean,
  ): void;
};

/** The options slice the embassy tooltip builder reads and rewrites. */
interface EmbassyTooltipOptions {
  recalculateCheapestRace?: boolean;
  race: Race;
  prices?: unknown;
}

/** The controller surface the embassy tooltip builder consumes. */
interface EmbassyTooltipController {
  fetchModel(options: unknown): EmbassyButtonTooltipModel;
  fetchExtendedModel(model: EmbassyButtonTooltipModel): void;
  game: GamePage;
}

/** The model slice the embassy tooltip builder renders. */
interface EmbassyButtonTooltipModel extends ButtonTooltipModel {
  description?: string;
  options: EmbassyTooltipOptions;
}

declare var EmbassyButtonHelper: {
  getTooltipHTML(
    controller: EmbassyTooltipController,
    model: EmbassyButtonTooltipModel,
  ): string;
  renderResourceChances(tooltip: HTMLElement, game: GamePage, race: Race): void;
};

interface Window {
  UIUtils: typeof UIUtils;
  ButtonModernHelper: typeof ButtonModernHelper;
  EmbassyButtonHelper: typeof EmbassyButtonHelper;
}
