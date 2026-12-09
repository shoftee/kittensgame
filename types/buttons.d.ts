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
  handler?: (model: ButtonModel, event: Event) => void;
  prices?: ResourcePrice[];
  priceRatio?: number;
  type?: string;
  twoRow?: boolean;
  isInQueue?: boolean;
  job?: string;
  loadout?: Loadout;
  building?:
    | BuildingName
    | PactName
    | ZigguratUpgradeName
    | ReligionUpgradeName
    | ChronoforgeUpgradeName
    | VoidSpaceUpgradeName;
}

interface CraftButtonOptions extends ButtonOptions {
  recipe: CraftName;
}

/** The options slice the embassy tooltip builder reads and rewrites. */
interface EmbassyTooltipOptions extends ButtonOptions {
  recalculateCheapestRace?: boolean;
  race: Race;
}

interface BcoinTradeOptions extends ButtonOptions {
  trade: "buy" | "sell";
}

interface ChallengeBtnOptions extends ButtonOptions {
  id: string;
}

/** The embassy button's model with its pin toggle link. */
interface EmbassyBtnModel extends BuildingBtnModel<EmbassyTooltipOptions> {
  pinLink: ButtonSegmentModel;
  isInQueue: boolean;
}

/**
 * Not a table row: EmbassyButtonController.getMetadata builds this from the
 * race each time, with localized strings and the embassy level as val/on. A
 * Race has none of label, description or a duplicated on.
 */
interface EmbassyMetadata extends MetadataSource {
  name: DiplomacyRaceId;
  val: number;
  on: number;
}

/** The auto-pin button's model with its pin toggle link. */
interface AutoPinnedBtnModel extends ButtonModel<ButtonOptions> {
  pinLink: ButtonSegmentModel;
}

/** The data model a controller builds from options and refreshes every tick. */
interface ButtonModel<O extends ButtonOptions = ButtonOptions> {
  name?: React.ReactNode;
  description?: string;
  type?: string;
  visible?: boolean;
  enabled: boolean;
  options: O;
  handler?: (model: ButtonModel, event: Event) => void;
  prices: ResourcePrice[];
  priceRatio: number | null | undefined;
  twoRow: boolean | null | undefined;
  highlightUnavailable?: boolean;
  resourceIsLimited?: boolean;
  isInQueue: boolean;
  refundPercentage: number;
  tooltipNameMobile?: boolean;
  /** Highlights the priced resources in the left panel while hovered. */
  hasResourceHover?: boolean;
}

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

/**
 * What MetadataBtnController's accessors read off a metadata object. Every
 * metadata type satisfies this structurally; which concrete type it is stays
 * the subclass's business.
 */
interface MetadataSource {
  name: string;
  label?: string;
  description?: string;
  flavor?: string;
  effects?: Record<string, number>;
  totalEffectsCached?: Record<string, number>;
  unlocked?: boolean;
}

/** The model shape MetadataBtnController's generic parameter must have. */
interface MetadataButtonModel<
  O extends ButtonOptions = ButtonOptions,
  Meta = any,
> extends ButtonModel<O> {
  metadata: Meta;
}

/** Model fields the building-button controllers attach in fetchModel. */
interface BuildingBtnModel<
  O extends ButtonOptions = ButtonOptions,
  Meta = any,
> extends MetadataButtonModel<O, Meta> {
  togglable?: boolean;
  togglableOnOffLink?: ButtonSegmentModel;
  toggleAutomationLink?: ButtonSegmentModel;
  showSellLink?: boolean;
  hasSellLink?: boolean;
  almostLimited?: boolean;
  /** The sell link segment, built by fetchModel while showSellLink is set. */
  sellLink?: ButtonSegmentModel;
  /** Toggling [–]/[+]/[–25]/[+25]/[–all]/[+all] links for togglable buildings (js/core.js). */
  offLinks?: ButtonSegmentModel[];
  addLinks?: ButtonSegmentModel[];
  /** Staged-building stage switch links (js/buildings.js). */
  stageLinks?: ButtonSegmentModel[];
  /** The meta-cache wrapper fetchModel attaches; staged buttons read through it. */
  metaAccessor?: BuildingExt;
}

interface BuildingBtnModernOptions extends ButtonOptions {
  building: BuildingName;
}

interface BuildingBtnModernModel<
  O extends BuildingBtnModernOptions = BuildingBtnModernOptions,
> extends BuildingBtnModel<O> {
  metadata: Building;
  metaAccessor: BuildingExt;
}

interface StagingBldButtonOptions extends ButtonOptions {
  building: BuildingName;
}

interface StagingBldBtnModel<
  O extends StagingBldButtonOptions = StagingBldButtonOptions,
> extends BuildingBtnModel<O> {
  metadata: StagedBuilding;
  metaAccessor: BuildingExt & { meta: StagedBuilding };
  stageLinks: ButtonSegmentModel[];
}

interface SpaceProgramBtnOptions extends ButtonOptions {
  id: SpaceUpgradeName;
}

interface SpaceProgramBtnModel<
  O extends SpaceProgramBtnOptions = SpaceProgramBtnOptions,
> extends BuildingBtnModel<O> {
  metadata: SpaceUpgradeMetadata;
}

interface PlanetBuildingBtnOptions extends ButtonOptions {
  id: SpaceBuildingName;
}

interface PlanetBuildingBtnModel<
  O extends PlanetBuildingBtnOptions = PlanetBuildingBtnOptions,
> extends BuildingBtnModel<O> {
  metadata: SpaceBuilding;
}

interface ChronoforgeBtnOptions extends ButtonOptions {
  id: ChronoforgeUpgradeName;
}

interface ChronoforgeBtnModel<
  O extends ChronoforgeBtnOptions = ChronoforgeBtnOptions,
> extends BuildingBtnModel<O> {
  metadata: ChronoforgeUpgradeMetadata;
}

interface VoidSpaceBtnOptions extends ButtonOptions {
  id: VoidSpaceUpgradeName;
}

interface VoidSpaceBtnModel<
  O extends VoidSpaceBtnOptions = VoidSpaceBtnOptions,
> extends BuildingBtnModel<O> {
  metadata: VoidSpaceUpgradeMetadata;
}

interface RefineCatnipButtonOptions extends ButtonOptions {
  prices: ResourcePrice[];
}

/** RefineCatnipButtonController's bulk-refine link (src/components/buildings/RefineCatnipButtonController.ts). */
interface RefineCatnipBtnModel extends ButtonModel<RefineCatnipButtonOptions> {
  prices: [ResourcePrice];
  x100Link: ButtonSegmentModel;
}

interface PrestigeButtonOptions extends ButtonOptions {
  id: PerkName;
}

interface ZigguratButtonOptions extends ButtonOptions {
  id: ZigguratUpgradeName;
}

interface UpgradeHQMetadata {
  name: string;
  label: string;
  val: number;
  on: number;
}

/** ZigguratBtnController's model, with its ziggurat upgrade row. */
interface ZigguratBtnModel extends BuildingBtnModel<ZigguratButtonOptions> {
  metadata: ZigguratUpgradeMetadata;
}

interface ReligionButtonOptions extends ButtonOptions {
  id: ReligionUpgradeName;
}

/** ReligionBtnController's model, with its religion upgrade row. */
interface ReligionBtnModel extends BuildingBtnModel<ReligionButtonOptions> {
  metadata: ReligionUpgradeMetadata;
}

interface TechButtonOptions extends ButtonOptions {
  id: TechId;
}

interface UpgradeButtonOptions extends ButtonOptions {
  id: WorkshopUpgradeName;
}

interface UpgradeBtnModel extends ButtonModel<UpgradeButtonOptions> {
  metadata: WorkshopUpgradeMetadata;
}

interface ZebraUpgradeOptions extends ButtonOptions {
  id: ZebraUpgradeName;
}

interface ZebraUpgradeBtnModel extends ButtonModel<ZebraUpgradeOptions> {
  metadata: ZebraUpgradeMetadata;
}

interface UpgradeBtnMetadata {
  name?: string;
  label?: string;
  description?: string;
  flavor?: string;
  effectDesc?: string;
  researched?: boolean;
  unlocked?: boolean;
  val?: number;
  on?: number;
  prices?: ResourcePrice[];
  effects?: Record<string, number>;
  totalEffectsCached?: Record<string, number>;
  unlocks?: Record<string, MetaSignal[]>;
  upgrades?: Record<string, MetaSignal[]>;
  handler?: (game: GamePage, meta: UpgradeBtnMetadata) => void;
  updateEffects?: (self: UpgradeBtnMetadata, game: GamePage) => void;
}

interface TechBtnModel extends ButtonModel<TechButtonOptions> {
  metadata: Tech;
}

interface PolicyButtonOptions extends ButtonOptions {
  id: PolicyId;
}

interface PolicyBtnModel extends ButtonModel<PolicyButtonOptions> {
  metadata: import("../src/data/row-state").RowState<Policy>;
}

/** The craft-button model's engineer-assignment link lists (src/components/workshop/CraftButtonController.ts). */
interface CraftBtnModel extends ButtonModel<CraftButtonOptions> {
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

/** The trade button's model with its all/half/fifth caravan amount links. */
interface TradeBtnModel extends ButtonModel<ButtonOptions & { race: Race }> {
  allLink: ButtonSegmentModel;
  halfLink: ButtonSegmentModel;
  fifthLink: ButtonSegmentModel;
}

interface JobButtonOptions extends ButtonOptions {
  job: JobName;
}

/** The village job button's live job plus assign/unassign link lists. */
interface JobBtnModel extends ButtonModel<JobButtonOptions> {
  job: Job;
  unassignLinks: ButtonSegmentModel[];
  assignLinks: ButtonSegmentModel[];
}

interface BiomeButtonOptions extends ButtonOptions {
  id: BiomeName;
}

interface BiomeBtnModel extends ButtonModel<BiomeButtonOptions> {
  metadata: Biome;
}

interface TranscendenceButtonOptions extends ButtonOptions {
  id: TranscendenceUpgradeName;
}

interface TranscendenceBtnModel extends BuildingBtnModel<TranscendenceButtonOptions> {
  metadata: TranscendenceUpgradeMetadata;
}

interface PactButtonOptions extends ButtonOptions {
  id: PactName;
}

interface PactBtnModel extends BuildingBtnModel<PactButtonOptions, Pact> {}

interface LoadoutButtonOptions extends ButtonOptions {
  loadout: Loadout;
}

/** The loadout button's edit-links list and pin link. */
interface LoadoutBtnModel extends ButtonModel<LoadoutButtonOptions> {}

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
  name: ResourceName;
  val: number;
  indent: number;
  hasResources?: boolean;
  children?: PriceLineModel[];
}

/** The automation/pollution/limited flags the tooltip renders rows for. */
interface ButtonTooltipMetadata {
  isAutomationEnabled?: boolean | null;
  effects?: Record<string, number>;
}

/** One rendered effect row in the tooltip's effects section. */
interface EffectModel {
  displayEffectName: string;
  displayEffectValue: string;
}

/**
 * The controller-built ButtonModel decorated with the fields the tooltip
 * builders render (ButtonTooltipController.extendModel attaches them to the
 * same object).
 */
interface ButtonTooltipModel<
  O extends ButtonOptions = ButtonOptions,
> extends ButtonModel<O> {
  metadata?: ButtonTooltipMetadata;
  priceModels?: PriceLineModel[];
  effectModels?: EffectModel[];
  flavor?: string;
  almostLimited?: boolean;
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
  handler: (
    event: MouseEvent,
    callback?: (result: BuyItemResult) => void,
  ) => void;
  /** Undefined renders; false hides the link. */
  visible?: boolean;
  /** Set by controllers that gate a link on game state (js/buildings.js stage links). */
  enabled?: boolean;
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
  | "not-enabled"
  | "require-confirmation";

interface BuyItemResult {
  itemBought: boolean;
  reason: BuyItemReason;
  def?: JQueryDeferred<BuyItemResult>;
}

/** The minimal callback surface the view layer wires through controllerOpts. */
interface ButtonControllerOpts {
  getName?: (model: ButtonModel) => React.ReactNode;
  updateVisible?: (model: ButtonModel) => void;
  updateEnabled?: (model: ButtonModel) => void;
}

/** A price line as stored in options.prices / metadata prices. */
interface ResourcePrice {
  name: ResourceName;
  val: number;
  isTemporary?: boolean;
  priceRatio?: number;
}

interface PriceSource extends ResourcePrice {
  baseVal?: number;
}

interface RecipeNameByType {
  bld: BuildingName;
  tech: TechId;
  policy: PolicyId;
  upg: WorkshopUpgradeName;
  zebra: ZebraUpgradeName;
  craft: CraftName;
  ru: ReligionUpgradeName;
  zu: ZigguratUpgradeName;
  tu: TranscendenceUpgradeName;
  pact: PactName;
  program: SpaceUpgradeName;
  spaceBld: SpaceBuildingName;
  cfu: ChronoforgeUpgradeName;
  vsu: VoidSpaceUpgradeName;
  embassy: DiplomacyRaceId;
  action:
    | "upgradeHQ"
    | "refineTears"
    | "sendExplorers"
    | "payDebt"
    | "fixCryochambers";
}

type FulfillmentRecipeType = keyof RecipeNameByType;

type FulfillmentKey = {
  [T in FulfillmentRecipeType]: `${T}:${RecipeNameByType[T]}`;
}[FulfillmentRecipeType];

type CraftFulfillmentKey = Extract<FulfillmentKey, `craft:${string}`>;

declare namespace com.nuclearunicorn.game.ui {
  export interface ButtonController {
    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(options: ButtonOptions): ButtonModel;
    getDescription(model: ButtonModel): string | undefined;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
    /** The link segments this button renders; flat entries inline, nested arrays as dropdown lists. */
    getLinks(
      model: ButtonModel,
    ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
  }
}

/** What TransformBtnController.transform/transformFixed report back. */
type TransformCallback = (result: BuyItemResult) => void;
