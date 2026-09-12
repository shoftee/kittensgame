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

/**
 * The controller-built ButtonModel decorated with the fields the tooltip
 * builders render (fetchExtendedModel attaches them to the same object).
 */
interface ButtonTooltipModel<
  O extends ButtonOptions = ButtonOptions,
> extends ButtonModel<O> {
  tooltipName?: boolean;
  metadata?: ButtonTooltipMetadata;
  priceModels?: PriceLineModel[];
  effectModels?: EffectModel[];
  flavor?: string;
}

/** The name/price node pair _renderPriceLine builds and returns. */
interface PriceLineNodes {
  name: HTMLElement;
  price: HTMLElement;
}

interface Window {
  ButtonModernHelper: typeof ButtonModernHelper;
  EmbassyButtonHelper: typeof EmbassyButtonHelper;
  TooltipPosition: typeof TooltipPosition;
}
