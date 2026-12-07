// Button / ButtonController type hierarchy.
//
// The classic tree builds this hierarchy with ES classes and registerClass:
// ButtonController -> (building/tech/religion/...)
// subclass controllers, consumed by the React button views. Namespaces here
// are TYPE-ONLY (interfaces only) so they merge with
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
  /** CraftButtonController: the craft recipe name (js/workshop.js). */
  recipe?: string;
  /** JobButtonController: the job name (js/village.js). */
  job?: string;
  /** LoadoutButtonController: the loadout (js/village.js). */
  loadout?: Loadout;
  /** BuildingBtnModernController: the building name (js/buildings.js). */
  building?: string;
}

/** The options slice the embassy tooltip builder reads and rewrites. */
interface EmbassyTooltipOptions extends ButtonOptions {
  recalculateCheapestRace?: boolean;
  race: Race;
}

interface BcoinTradeOptions extends ButtonOptions {
  trade: "buy" | "sell";
}

/** The embassy button's model with its pin toggle link. */
interface EmbassyBtnModel extends ButtonModel<EmbassyTooltipOptions> {
  pinLink: ButtonSegmentModel;
}

/** The auto-pin button's model with its pin toggle link. */
interface AutoPinnedBtnModel extends ButtonModel<ButtonOptions> {
  pinLink: ButtonSegmentModel;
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
  toggle: ButtonSegmentModel;
}

/** ShatterTCBtnController's cycle-jump links, rebuilt on every fetchModel. */
interface ShatterTCBtnModel extends ButtonModel<ButtonOptions> {
  tenErasLink: ButtonSegmentModel;
  previousCycleLink: ButtonSegmentModel;
  nextCycleLink: ButtonSegmentModel;
  /** Present only while the shatterYearBoost effect is non-zero. */
  customLink?: ButtonSegmentModel;
}

/** UseHeatBtnController's use-all link (plus the optional custom shatter link). */
interface UseHeatBtnModel extends ButtonModel<ButtonOptions> {
  useAllLink: ButtonSegmentModel;
  customLink?: ButtonSegmentModel;
}

/** Model fields the building-button controllers attach in fetchModel. */
interface BuildingBtnModel extends ButtonModel<ButtonOptions> {
  metadata: any;
  togglable?: boolean;
  togglableOnOffLink?: ButtonSegmentModel;
  toggleAutomationLink?: ButtonSegmentModel;
  showSellLink?: boolean;
  hasSellLink?: boolean;
  /** The sell link segment, built by fetchModel while showSellLink is set. */
  sellLink?: ButtonSegmentModel;
  /** Toggling [–]/[+]/[–25]/[+25]/[–all]/[+all] links for togglable buildings (js/core.js). */
  offLinks?: ButtonSegmentModel[];
  addLinks?: ButtonSegmentModel[];
  /** Staged-building stage switch links (js/buildings.js). */
  stageLinks?: ButtonSegmentModel[];
}

/** RefineCatnipButtonController's bulk-refine link (js/buildings.js). */
interface RefineCatnipBtnModel extends ButtonModel<ButtonOptions> {
  x100Link: ButtonSegmentModel;
}

/** The craft-button model's engineer-assignment link lists (js/workshop.js). */
interface CraftBtnModel extends ButtonModel<ButtonOptions> {
  /** The CraftRecipe this button crafts. */
  craft: CraftRecipe;
  /** [-]/[+]/[-25]/[+25]/... engineer assignment links; empty without mechanization. */
  assignCraftLinks: ButtonSegmentModel[];
  unassignCraftLinks: ButtonSegmentModel[];
}

/** The sacrifice/refine transform buttons' links, rebuilt on every fetchModel. */
interface TransformBtnModel extends ButtonModel<ButtonOptions> {
  fifthLink: ButtonSegmentModel;
  halfLink: ButtonSegmentModel;
  allLink: ButtonSegmentModel;
}

/** The village job button's live job plus assign/unassign link lists. */
interface JobBtnModel extends ButtonModel<ButtonOptions & { job: string }> {
  job: Job;
  unassignLinks: ButtonSegmentModel[];
  assignLinks: ButtonSegmentModel[];
}

/** The loadout button's edit-links list and pin link. */
interface LoadoutBtnModel extends ButtonModel<
  ButtonOptions & { loadout: Loadout }
> {}

/** The hunt button's squad-count links, rebuilt on every fetchModel. */
interface HuntBtnModel extends ButtonModel<ButtonOptions> {
  fifthLink: ButtonSegmentModel;
  halfLink: ButtonSegmentModel;
  allLink: ButtonSegmentModel;
}

/** The festival button's multi-hold links, rebuilt on every fetchModel. */
interface FestivalBtnModel extends ButtonModel<ButtonOptions> {
  x10Link: ButtonSegmentModel;
  x100Link: ButtonSegmentModel;
}

/** The biome button's live biome plus its togglable flag. */
interface BiomeBtnModel extends ButtonModel<ButtonOptions> {
  metadata: Biome;
  togglable: boolean;
  offLinks: ButtonSegmentModel[];
  addLinks: ButtonSegmentModel[];
}

/** The refine-tears button's quantity links, wired by the controller. */
interface RefineTearsBtnModel extends ButtonModel<ButtonOptions> {
  fiveLink: ButtonSegmentModel;
  twentyFiveLink: ButtonSegmentModel;
  hundredLink: ButtonSegmentModel;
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

/** What the sell-link tooltip reads off the model. */
interface SellTooltipModel {
  refundPercentage: number;
  prices: ResourcePrice[];
}

/** A small in-button link (toggle, use-all, shatter amount) built by fetchModel. */
interface ButtonSegmentModel {
  /** Misleading name, actually the button text. */
  title: string;
  /** List links only: drives the `<id>Link` CSS class on the root anchor. */
  id?: string;
  cssClass?: string;
  /** Misleading name, actually assigned to the 'title' attribute of the link */
  tooltip?: string;
  handler: (event: MouseEvent, callback?: (result: boolean) => void) => void;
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
    /** The link segments this button renders; flat entries inline, nested arrays as dropdown lists. */
    getLinks(
      model: ButtonModel,
    ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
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

  export interface PraiseBtnController extends ButtonController {}

  export interface ResetFaithBtnController extends ButtonController {}

  export interface TranscendBtnController extends ButtonController {}

  /** The controller surface the religion tab's stackable buttons rely on. */
  export interface BuildingStackableBtnController extends ButtonController {
    fetchModel(options: ButtonOptions): BuildingBtnModel;
    sell(event: Event, model: ButtonModel): number;
    hasSellLink(model: ButtonModel): boolean;
    off(model: ButtonModel, amt?: number): void;
    on(model: ButtonModel, amt?: number): void;
    offAll(model: ButtonModel): void;
    onAll(model: ButtonModel): void;
  }

  /** One-shot research buttons (core.js BuildingNotStackableBtnController). */
  export interface BuildingNotStackableBtnController extends ButtonController {
    fetchModel(options: ButtonOptions): BuildingBtnModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
    onPurchase(model: ButtonModel): void;
  }

  /** Workshop upgrade research buttons (js/workshop.js). */
  export interface UpgradeButtonController extends BuildingNotStackableBtnController {}

  /** Science tech research buttons (js/science.js). */
  export interface TechButtonController extends BuildingNotStackableBtnController {}

  /** Zebra-outpost upgrade research buttons (js/workshop.js). */
  export interface ZebraUpgradeButtonController extends BuildingNotStackableBtnController {}

  /** Craft buttons with engineer assignment (js/workshop.js). */
  export interface CraftButtonController extends ButtonController {
    fetchModel(options: ButtonOptions): CraftBtnModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
    assignCraftJob(model: CraftBtnModel, value: number): void;
    unassignCraftJob(model: ButtonModel, value: number): void;
  }

  /** Village job buttons (js/village.js). */
  export interface JobButtonController extends ButtonController {
    fetchModel(options: ButtonOptions & { job: string }): JobBtnModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
    assignJobs(model: JobBtnModel, amt: number): void;
    assignAllJobs(model: JobBtnModel): void;
    unassignJobs(model: JobBtnModel, amt: number): void;
    unassignAllJobs(model: JobBtnModel): void;
  }

  /** Village loadout buttons (js/village.js). */
  export interface LoadoutButtonController extends ButtonController {
    fetchModel(options: ButtonOptions & { loadout: Loadout }): LoadoutBtnModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
    saveLoadout(loadout: Loadout): void;
    renameLoadout(loadout: Loadout): void;
    deleteLoadout(loadout: Loadout): void;
  }

  export interface ReligionBtnController extends BuildingStackableBtnController {}

  export interface ZigguratBtnController extends BuildingStackableBtnController {}

  export interface PactsBtnController extends BuildingStackableBtnController {}
}

/** The controller surface behind the unicorn sacrifice / TC refine buttons. */
interface TransformBtnControllerLike
  extends com.nuclearunicorn.game.ui.ButtonController {
  fetchModel(options: ButtonOptions): TransformBtnModel;
  getLinks(
    model: ButtonModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
  hasResources(model: ButtonModel, prices?: ResourcePrice[]): boolean;
  getCanAfford(model: ButtonModel): number;
  transform(
    model: ButtonModel,
    divider: number,
    event?: Event,
    callback?: (result: boolean) => void,
  ): void;
  transformFixed(
    model: ButtonModel,
    amt: number,
    event?: Event,
    callback?: (result: boolean) => void,
  ): void;
}

/** The controller surface behind the refine-tears button. */
interface RefineTearsBtnControllerLike
  extends com.nuclearunicorn.game.ui.ButtonController {
  fetchModel(options: ButtonOptions): RefineTearsBtnModel;
  getLinks(
    model: ButtonModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
  buyItem(
    model: ButtonModel,
    event?: Event | null,
    count?: number,
  ): BuyItemResult;
  hasResources(model: ButtonModel, prices?: ResourcePrice[]): boolean;
}
