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
  options: ButtonOptions;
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
  fetchModel(options: ButtonOptions): ButtonTooltipModel;
  fetchExtendedModel(model: ButtonTooltipModel): void;
  getDescription(model: ButtonTooltipModel): string;
  game: GamePage;
}

interface Window {
  ButtonModernHelper: typeof ButtonModernHelper;
  EmbassyButtonHelper: typeof EmbassyButtonHelper;
  TooltipPosition: typeof TooltipPosition;
}
