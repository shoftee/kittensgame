// Ambient bare names for the ES modules parked on window by src/. The shared
// model shapes the classes and this file agree on are declared here, once.

/** One rendered price line; children are unrolled sub-components. */
interface PriceLineModel {
  title: string;
  displayValue: string;
  hasResources?: boolean;
  children?: (PriceLineModel & { indent: number })[];
}

/** The controller surface getTooltipHTML consumes. */
interface TooltipController {
  fetchModel(options: unknown): ButtonTooltipModel;
  fetchExtendedModel(model: ButtonTooltipModel): void;
  getDescription(model: ButtonTooltipModel): string;
  game: GamePage;
}

/** The model slice the tooltip builders render. */
interface ButtonTooltipModel {
  name: string;
  options?: unknown;
  tooltipName?: boolean;
  metadata?: {
    isAutomationEnabled?: boolean;
    effects?: Record<string, number>;
    almostLimited?: boolean;
  };
  priceModels?: PriceLineModel[];
  effectModels?: { displayEffectName: string; displayEffectValue: string }[];
  flavor?: string;
  refundPercentage: number;
  prices?: { name: string; isTemporary?: boolean }[];
}

declare var UIUtils: {
  attachTooltip(
    game: Game,
    container: HTMLElement,
    topPosition?: number,
    leftPosition?: number,
    htmlProvider?: () => string,
  ): void;
  hideTooltip(game: Game): void;
};

declare var ButtonModernHelper: {
  getSellTooltip(game: GamePage, model: ButtonTooltipModel): string;
  getTooltipHTML(
    controller: TooltipController,
    model: ButtonTooltipModel,
  ): string;
  renderPrices(tooltip: HTMLElement, model: ButtonTooltipModel): void;
  _renderPriceLine(
    tooltip: HTMLElement,
    price: PriceLineModel,
  ): { name: HTMLElement; price: HTMLElement };
  renderEffects(
    tooltip: HTMLElement,
    effects: ButtonTooltipModel["effectModels"],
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
