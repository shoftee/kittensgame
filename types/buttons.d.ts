// Button / ButtonController type hierarchy.
//
// The classic tree builds this hierarchy with ES classes and registerClass:
// ButtonController -> ButtonModernController -> (building/tech/religion/...)
// subclass controllers, with the parallel Button -> ButtonModern -> subclass
// views. Namespaces here are TYPE-ONLY (interfaces only) so they merge with
// the loose `declare var com: any` in legacy-globals.d.ts without turning
// every unchecked com.* member access into an error.

/** Per-button option fields accepted by any button controller. */
interface ButtonOptions {
  id?: string;
  name?: string;
  description?: string;
  handler?: (event: Event) => void;
  prices?: ResourcePrice[];
  priceRatio?: number;
  type?: string;
  twoRow?: boolean;
  isInQueue?: boolean;
}

/** The options slice the embassy tooltip builder reads and rewrites. */
interface EmbassyTooltipOptions extends ButtonOptions {
  recalculateCheapestRace?: boolean;
  race: Race;
}

/** The data model a controller builds from options and refreshes every tick. */
interface ButtonModel<O extends ButtonOptions = ButtonOptions> {
  name: string;
  description: string;
  type: string;
  visible: boolean;
  enabled: boolean;
  options: O;
  handler: ((event: Event) => void) | null;
  prices: ResourcePrice[];
  priceRatio: number | null;
  twoRow: boolean | null;
  refundPercentage: number;
  highlightUnavailable: boolean;
  resourceIsLimited: boolean;
  multiplyEffects: boolean;
  /** Highlights the priced resources in the left panel while hovered. */
  hasResourceHover?: boolean;
  /** Used for tooltip rendering (queued embassies) */
  isInQueue: boolean;
}

/** AccelerateTimeBtnController's on/off toggle link. */
interface AccelerateTimeBtnModel extends ButtonModel<ButtonOptions> {
  toggle: ButtonLinkModel;
}

/** ShatterTCBtnController's cycle-jump links, rebuilt on every fetchModel. */
interface ShatterTCBtnModel extends ButtonModel<ButtonOptions> {
  tenErasLink: ButtonLinkModel;
  previousCycleLink: ButtonLinkModel;
  nextCycleLink: ButtonLinkModel;
  /** Present only while the shatterYearBoost effect is non-zero. */
  customLink?: ButtonLinkModel;
}

/** UseHeatBtnController's use-all link (plus the optional custom shatter link). */
interface UseHeatBtnModel extends ButtonModel<ButtonOptions> {
  useAllLink: ButtonLinkModel;
  customLink?: ButtonLinkModel;
}

/** Model fields the building-button controllers attach in fetchModel. */
interface BuildingBtnModel extends ButtonModel<ButtonOptions> {
  metadata: any;
  togglable?: boolean;
  togglableOnOffLink?: ButtonLinkModel;
  toggleAutomationLink?: ButtonLinkModel;
  showSellLink?: boolean;
  hasSellLink?: boolean;
}

/** One rendered price line; children are unrolled sub-components. */
interface PriceLineModel {
  title: string;
  displayValue: string;
  hasResources?: boolean;
  children?: PriceLineModel[];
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

/** A small in-button link (toggle, use-all, shatter amount) built by fetchModel. */
interface ButtonLinkModel {
  /** Misleading name, actually the button text. */
  title: string;
  /** List links only: drives the `<id>Link` CSS class on the root anchor. */
  id?: string;
  cssClass?: string;
  /** Misleading name, actually assigned to the 'title' attribute of the link */
  tooltip?: string;
  handler: (event: Event) => void;
  /** Undefined renders; false hides the link. */
  visible?: boolean;
  /** React tooltip payload; rendered through WTooltipContent when set. */
  tooltipPayload?: () => TooltipPayload;
}

/** Why a buy succeeded or failed; see ButtonController.buyItem in core.js. */
type BuyItemReason =
  | "paid-for"
  | "dev-mode"
  | "item-is-free"
  | "read-only"
  | "not-unlocked"
  | "already-bought"
  | "blocked"
  | "player-denied"
  | "cannot-afford"
  | "not-enabled";

interface BuyItemResult {
  itemBought: boolean;
  reason: BuyItemReason;
}

/** The minimal callback surface the view layer wires through controllerOpts. */
interface ButtonControllerOpts {
  getName?: (model: ButtonModel) => string;
  updateVisible?: (model: ButtonModel) => void;
  updateEnabled?: (model: ButtonModel) => void;
}

/** A price line as stored in options.prices / metadata prices. */
interface ResourcePrice {
  name: string;
  val: number;
  isTemporary?: boolean;
}

declare namespace com.nuclearunicorn.game.ui {
  export interface ButtonController {
    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(options: ButtonOptions): ButtonModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
  }

  /** Missions on the Space tab's Ground Control panel (js/space.js). */
  export interface SpaceProgramBtnController {
    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(options: ButtonOptions): BuildingBtnModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
  }
}
