// Button / ButtonController type hierarchy.
//
// The classic tree builds this hierarchy with ES classes and registerClass:
// ButtonController -> ButtonModernController -> (building/tech/religion/...)
// subclass controllers, with the parallel Button -> ButtonModern -> subclass
// views. Namespaces here are TYPE-ONLY (interfaces only) so they merge with
// the loose `declare var com: any` in legacy-globals.d.ts without turning
// every unchecked com.* member access into an error.

/** A price line as stored in options.prices / metadata prices. */
interface ResourcePrice {
  name: string;
  val: number;
  isTemporary?: boolean;
}

/** A small in-button link (toggle, use-all, shatter amount) built by fetchModel. */
interface ButtonLinkModel {
  title: string;
  cssClass?: string;
  /** Native title attribute text. */
  tooltip?: string;
  handler: (event: Event) => void;
  /** Undefined renders; false hides the link. */
  visible?: boolean;
}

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

/** The data model a controller builds from options and refreshes every tick. */
interface ButtonModel<O extends ButtonOptions> {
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
  resourceIsLimited: string;
  multiplyEffects: boolean;
  isInQueue: boolean;
  /** AccelerateTimeBtnController's on/off toggle link. */
  toggle?: ButtonLinkModel;
}

declare namespace com.nuclearunicorn.game.ui {
  /** The minimal callback surface the view layer wires through controllerOpts. */
  interface ButtonControllerOpts {
    getName?: (model: ButtonModel) => string;
    updateVisible?: (model: ButtonModel) => void;
    updateEnabled?: (model: ButtonModel) => void;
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

  export interface ButtonController {
    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(options: ButtonOptions): ButtonModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
  }
}
