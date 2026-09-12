// Game model types: the classic game's mutable surfaces the typed src/
// components read and call into. Ambient automatically (no imports here).

interface GameResource {
  visible: boolean;
  unlocked: boolean;
  maxValue: number;
  calculatePerDay: number;
  calculateOnYear: number;
  type: string;
  color: string;
  style: React.CSSProperties;
  value: number;
  isHidden: boolean;
  title: string;
  name: string;
  craftable?: boolean;
  isHiddenFromCrafting: boolean;
  /** Resource category tag (e.g. "baseMetal"); empty for untagged resources. */
  tag?: string;
  /** Set for resources that recompute every tick and skip the save file. */
  transient?: boolean;
  perTickCached?: number;
  /** Survives a hard reset (false for run-scoped resources). */
  persists?: boolean;
  calculatePerTick?(
    game: GamePage,
    res: GameResource,
    withConversion: boolean,
  ): number;
  isRefundable(game: GamePage): boolean;
}

interface GamePop {
  job: string?;
  /** Promotion tier; 0 is unranked (village.js initializes rank = 0). */
  rank?: number;
  /** Craft this engineer specialises in (workshop.js). */
  engineerSpeciality?: string;
  favorite?: boolean;
  color?: number;
  variety?: number;
  fakeColor?: number;
  fakeVariety?: number;
}

interface Building {
  on: number;
  val: number;
  effects: Record<string, number>;
  jammed?: boolean;
  calculateEffects?(self: Building, game: GamePage): void;
}

interface Planet {
  name: string;
  label: string;
  routeDays: number;
  /** True once the planet has been sent a mission. */
  reached: boolean;
  unlocked: boolean;
  buildings?: Building[];
}

interface Season {
  name: string;
  modifiers: Record<string, number>;
}

/** Result of getBiome: a named map region. */
interface Biome {
  title: string;
}

/** The expedition map state (js/village.js Map). */
interface VillageMap {
  /** Biome id string; null before the first expedition (village.js:3260). */
  lastBiome: string | null;
  /** Biome id string; null unless an expedition is underway. */
  currentBiome: string | null;
  squad: {
    hp: number;
  };
  getMaxHP(): number;
}

/** One sell offer on a race (diplomacy.js race tables). */
interface SellOptions {
  name: string;
  value: number;
  /** Base trade chance before ambassadors/embassies; season-shifted. */
  chance: number;
  width?: number;
  minLevel?: number;
  seasons?: Record<string, number>;
}

interface Race {
  pinned: boolean;
  title: string;
  buys: GameResource[];
  sells: SellOptions[];
  embassyPrices?: unknown[];
  energy?: number;
}

interface TradePin {
  race: Race;
  title?: string;
  buy: string;
  sell: string;
  // not used??
  //highlight?: boolean;
  handler: () => void;
}

interface Loadout {
  title: string;
  pinned: boolean;
  lastSelected: boolean | undefined;
  setLoadout(setLeader: boolean): void;
}

interface CraftRecipe {
  name: string;
  unlocked: boolean;
}

interface ResourcePrice {
  name: string;
  val: number;
}

/** Per-job production modifiers, e.g. { wood: 0.018 } for woodcutters. */
type JobModifiers = Record<string, number>;

interface Job {
  name: string;
  modifiers: JobModifiers;
}

/** science.get(id): tech metadata; researched gates unlocks. */
interface Tech {
  name: string;
  researched: boolean;
  unlocked?: boolean;
  prices?: ResourcePrice[];
  /** Policies re-describe themselves from the live game state. */
  calculateEffects?(self: Tech, game: GamePage): void;
}

interface ScienceManager {
  techs: Tech[];
  policies: Tech[];
  /** Panel filter flags (panel checkbox state). */
  hideResearched?: boolean;
  policyToggleResearched?: boolean;
  policyToggleBlocked?: boolean;
  /** Metadata lookup. Call sites only pass defined ids; unknown ids are a bug. */
  get(researchId: string): Tech;
  /** Metadata lookup over policies; undefined when the id is unknown. */
  getPolicy(policyId: string): Tech | undefined;
  updateEffectCached(): void;
}

interface ChallengesManager {
  isActive(challengeId: string): boolean;
  challenges: Challenge[];
  panelData: Record<string, PanelState>;
  reserves: ReservesManager;
  getChallenge(challengeId: string): Challenge;
  anyChallengeActive(): boolean;
  getCountPending(): number;
  applyPending(isIronWillPending?: boolean): void;
  update(): void;
  onRunReset(): void;
  updateEffectCached(): void;
  /** Copies only the listed keys out of metadata rows before saving. */
  filterMetadata(
    metadata: object[],
    keys: string[],
    extra?: unknown,
  ): {
    val?: number;
    on?: number;
    isAutomationEnabled?: boolean | null;
    [key: string]: unknown;
  }[];
}

interface Challenge {
  name: string;
  label: string;
  description: string;
  unlocked: boolean;
  pending: boolean;
  active: boolean;
  researched: boolean;
  on: number;
  /** Effect values for the current active/inactive state, written by calculateEffects. */
  effects: Record<string, number>;
  /** Per-effect values as of the last updateEffectCached pass; empty before the challenge is entered. */
  totalEffectsCached?: Record<string, number>;
}

interface PanelState {
  collapsed: boolean;
}

interface ReserveKitten extends GamePop {
  name: string;
  trait: { title: string };
}

interface ReservesManager {
  /**
   * Amount per reserved resource; number-typed because the only writer is
   * calculateReserveResources, but loaded unvalidated from the save file.
   */
  reserveResources: Record<string, number>;
  reserveKittens: ReserveKitten[];
  reserveCryochambers: number;
  reservesExist(): boolean;
  addReserves(): void;
}

interface EffectDisplayParams {
  displayEffectName: string;
  displayEffectValue: string;
}

interface Pact {
  val: number;
}

interface ReligionManager {
  faith: number;
  faithRatio: number;
  getHasUnlockedUnicornSacrifice(): boolean;
  sacrificeUnicornsToTarget(amount: number): number;
  getAvailableUnicornSacrifices(): number;
  getPact(pactId: string): Pact;
  praise(event?: Event): void;
  sacrificeAllUnicorns(event?: Event): void;
  update(): void;
  updateEffectCached(): void;
  /** Zodiac/Transcendence/Unicorn/RU upgrade lookups over the religion tables. */
  getTU(
    id: string,
  ):
    | { val?: number; on?: number; researched?: boolean; tier?: number }
    | undefined;
  getRU(id: string):
    | {
        val: number;
        on: number;
        calculateEffects?(self: unknown, game: GamePage): void;
      }
    | undefined;
  getApocryphaResetBonus(bonusRatio?: number): number;
  getApocryphaBonus(): number;
  getSolarRevolutionRatio(): number;
  getHGScalingBonus(): number;
  pactsManager: {
    pacts: Pact[];
    getNecrocornDeficitConsumptionModifier(): number;
  };
  corruption: number;
  transcendenceTier: number;
  transcendenceUpgrades: { [key: string]: unknown }[];
  zigguratUpgrades: { name: string }[];
  religionUpgrades: { name: string }[];
  getZU(
    id: string,
  ): { val?: number; on?: number; researched?: boolean } | undefined;
  filterMetadata(
    metadata: object[],
    keys: string[],
    extra?: unknown,
  ): { [key: string]: unknown }[];
  getCorruptionPerTick(pretendExistNecrocorn?: boolean): number;
  /**
   * Corruption modifier list for the necrocorn breakdown; an ARRAY that also
   * carries summary fields (finalCorruptionPerTick etc.); null when uncached.
   */
  corruptionCached:
    (CorruptionModifier[] & { finalCorruptionPerTick?: number }) | null;
}

/** One additive/multiplicative corruption effect row. */
type CorruptionModifier = {
  behavior: string;
  label?: string;
  value?: number;
} & Record<string, unknown>;

interface Stat {
  name: string;
  title: string;
  val: number;
  unlocked: boolean;
}

interface StatGroup {
  title: string;
  group: Stat[];
}

interface StatsManager {
  stats: Stat[];
  statsCurrent: Stat[];
  statGroups: StatGroup[];
  getStatCurrent(name: string): Stat;
  getStat(name: string): Stat | undefined;
  update(): void;
}

interface Achievement {
  name: string;
  title: string;
  description: string;
  unlocked: boolean;
  unethical?: boolean;
  hidden?: boolean;
  starCondition?: unknown;
  starUnlocked?: boolean;
  starDescription?: string;
}

interface Badge {
  name: string;
  title: string;
  description: string;
  unlocked: boolean;
  fullyHidden?: boolean;
}

interface AchievementsManager {
  achievements: Achievement[];
  badges: Badge[];
  hasUnlocked(): boolean;
  get(name: string): Achievement | undefined;
  unlockBadge(name: string): void;
  update(): void;
}

interface GameOptions {
  highlightUnavailable?: boolean;
  usePercentageConsumptionValues?: boolean;
  usePerSecondValues?: boolean;
  usePercentageResourceValues?: boolean;
  /** Hides the pollution toolbar icon (setting: "This one is a lie"). */
  disablePollution?: boolean;
  batchSize?: number;
  noConfirm?: boolean;
  disableTelemetry?: boolean;
  notation?: string;
  [key: string]: unknown;
}

interface WorkshopManager {
  crafts: CraftRecipe[];
  upgrades: { name: string; researched: boolean; unlocked?: boolean }[];
  /** Engineers assigned to this craft. */
  getEffectEngineer(resName: string, afterCraft?: boolean): number;
  getCraftPrice(recipe: CraftRecipe): ResourcePrice[];
  getCraftAllCount(craftName: string): number;
  getCraft(craftName: string): CraftRecipe;
  /** Workshop upgrade metadata lookup. */
  get(id: string): { researched: boolean; unlocked?: boolean };
  getZebraUpgrade(
    name: string,
  ): { researched: boolean; unlocked?: boolean } | undefined;
  getConsumptionEngineers(craft?: CraftRecipe): Record<string, number>;
  hideResearched?: boolean;
  craft(
    resName: string,
    amount: number,
    suppressUndo?: boolean,
    forceAll?: boolean,
    bypassResourceCheck?: boolean,
  ): void;
  craftAll(craftName: string): void;
  update(): void;
  updateEffectCached(): void;
}

interface DiplomacyManager {
  races: Race[];
  tradeAll(race: Race): void;
  hasUnlockedRaces(): boolean;
  update(): void;
  getAmbassadorEffect(effectName: string): number;
  get(name: string): Race | undefined;
  getCheapestEmbassy(): string;
  getMarkerCap(): number;
  onLeavingIW(): void;
  getResourceTradeChance(sellOptions: unknown, race: unknown): number;
  getSpiceTradeChance(race: unknown): number;
}

interface VillageManager {
  getKittens(): number;
  updateResourceProduction(): void;
  updateEffectCached(): void;
  resetState(): void;
  save(saveData: unknown): void;
  load(saveData: unknown): void;
  updateHappines(): void;
  update(): void;
  getResProduction(): Record<string, number>;
  getResConsumption(): Record<string, number>;
  /** KittenSim instance (js/village.js); owns the kitten array. */
  sim: {
    kittens: GamePop[];
    maxKittens: number;
    nextKittenProgress: number;
    sortKittensByExp(): void;
    sortKittensByFavorite(): void;
    [key: string]: unknown;
  };
  maxKittens: number;
  calculateKittensPerTick(): number;
  getFreeKittens(): number;
  getEffectLeader(trait: string, defaultObject?: unknown): number;
  huntAll(event?: Event): void;
  getHappinessFromKarma(): number;
  getUnhappiness(): number;
  getEnvironmentEffect(): number;
  getOverpopulation(): number;
  happiness: number;
  map: VillageMap;
  /** Metadata lookup; undefined when the id is unknown (getMeta falls through). */
  getBiome(biomeId: string): Biome | undefined;
  /** Null when the village has no leader (village.js keeps leader: null). */
  leader: GamePop | null;
  getStyledName(kitten: GamePop, isLeaderPanel: boolean): string;
  /** Metadata lookup; undefined when the job name is unknown. */
  getJob(jobName: string): Job | undefined;
  loadoutController: {
    loadouts: Loadout[];
    toggleDefaultLoadouts(): void;
  };
  jobs: Job[];
}

interface CalendarManager {
  festivalDays: number;
  daysPerSeason: number;
  ticksPerDay: number;
  getCurSeason(): Season;
  getCurSeasonTitle(): string;
  getCurSeasonTitleShorten(): string;
  getWeatherMod(res: GameResource): number;
  cycleEffectsBasics(effects: object, buildingName: string): void;
  cycleEffectsFestival(effects: object): void;
  resetState(): void;
  save(saveData: unknown): void;
  load(saveData: unknown): void;
  update(): void;
  tick(): void;
  cryptoPrice: number;
  seasonsPerYear: number;
  day: number;
  year: number;
}

interface PrestigeManager {
  perks: {
    name: string;
    researched: boolean;
    reserve?: boolean;
    unlocks?: unknown[];
  }[];
  getPerk(perkId: string): {
    researched: boolean;
    reserve?: boolean;
    unlocks?: unknown[];
  };
  updateEffectCached(): void;
  getParagonProductionRatio(): number;
}

interface UIManager {
  render(): void;
  isEffectMultiplierEnabled(): boolean;
  checkForUpdates(): void;
  defaultSchemes: string[];
  resetConsole(): void;
  updateOptions(): void;
  renderFilters(): void;
  save(saveData: unknown): void;
  load(saveData: unknown): void;
  saveExport(encodedData: string, rawData: unknown): void;
  update(): void;
  displayAutosave(): void;
  formatStackRow(label: string, value: string): string;
  unlockScheme(name: string): void;
  onLoad(): void;
  confirm(
    title: unknown,
    message: string,
    callbackOk: () => void,
    callbackCancel?: () => void,
  ): unknown;
  zoomUp(): void;
  zoomDown(): void;
}

interface ResourcePool {
  energyProd: number;
  energyCons: number;
  energyWinterProd: number;
  getEnergyDelta(): number;
  showHiddenResources: boolean;
  resources: GameResource[];
  getPseudoResources(): GameResource[];
  get(name: string): GameResource;
  /** True when the stock covers `amount` batches of every price. */
  hasRes(prices: ResourcePrice[], amount?: number): boolean;
  isNormalCraftableResource(resource: GameResource): boolean;
  setResourceIsHidden(resName: string, hide: boolean): void;
  isStorageLimited(prices: ResourcePrice[]): boolean;
  payPrices(prices: ResourcePrice[]): void;
  addResEvent(resName: string, amount: number): void;
  addResMaxRatios(res: GameResource, effectValue: number): number;
  /** Scales *Max effects by barn/warehouse ratios; returns a new record. */
  addBarnWarehouseRatio(
    effects: Record<string, number>,
  ): Record<string, number>;
  /** Stores the VillageManager back-reference (js/resources.js only keeps it). */
  setVillage(villageManager: VillageManager): void;
  resetState(): void;
  save(saveData: unknown): void;
  load(saveData: unknown): void;
  update(): void;
  updateMaxValueAll(): void;
  resConsHackForResTable(): void;
  getEnergyProductionRatio(): number;
  getEnergyConsumptionRatio(): number;
  createResource(name: string): GameResource;
}

interface BuildingManager {
  buildingsData: Building[];
  cathPollution: number;
  pollutionEffects: Record<string, number>;
  effectsBase: Record<string, number>;
  getPollutionLevelBase(): number;
  getEquilibriumPollution(): number;
  getPollutionLevel(basePolution?: number): number;
  cathPollutionPerTick: number;
  get(name: string): Building;
  getBuildingExt(name: string): { meta: Building } | undefined;
  update(): void;
  updateEffectCached(): void;
  cacheCathPollutionPerTick(): void;
}

interface SpaceManager {
  hideResearched?: boolean;
  programs: { name: string }[];
  spaceBuildingsMap: Record<string, { name: string }>;
  planets: Planet[];
  getBuilding(name: string): Building;
  getPlanet(name: string): Planet;
  getProgram(name: string): { on: number; val: number } | undefined;
  update(): void;
  updateEffectCached(): void;
}

interface QueueOptions {
  name: string;
  label: string;
}

interface QueueSource {
  name: string;
  label: string;
}

interface QueueItem {
  name: name;
  type: type;
  label: label;
  value: amtToQueue;
}

interface QueueItemModel {
  prices: ResourcePrice[];
}

interface QueueManager {
  remove(index: number, amount: number): boolean;
  pushBack(index: number): void;
  pushFront(index: number): void;
  getQueueElementControllerAndModel(item: QueueItem): {
    controller: unknown;
    model: QueueItemModel;
  };
  getQueueElementModel(item: QueueItem): QueueItemModel;
  getQueueOptions(typeIdState: string): QueueOptions[];
  queueLength(): number;
  cap: number;
  queueSourcesArr: QueueSource[];
  toggleAlphabeticalSort(): void;
  queueItems: QueueItem[];
  addToQueue(
    name: string,
    typeIdState: string,
    label: string,
    e: React.MouseEvent<Element, MouseEvent>,
  ): void;
  alphabeticalSort: boolean | undefined;
}

interface TimeManager {
  queue: QueueManager;
  isAccelerated: boolean;
  heat: number;
  /** Which shatter path to simulate (0 = direct, 1 = group cycles). */
  testShatter: number;
  updateQueue(): void;
  updateEffectCached(): void;
  update(): void;
  gainTemporalFlux(timestamp: number): void;
  /** Void-space upgrade lookup; undefined when the id is unknown. */
  getVSU(id: string): { val: number; on?: number } | undefined;
  /** Chronoforge upgrade lookup; undefined when the id is unknown. */
  getCFU(id: string):
    | {
        val: number;
        on: number;
        heat?: number;
        unlocked?: boolean;
        researched?: boolean;
        isAutomationEnabled?: boolean | null;
      }
    | undefined;
  chronoforgeUpgrades: { name: string; [key: string]: unknown }[];
  voidspaceUpgrades: { [key: string]: unknown }[];
  /** Copies only the listed keys out of metadata rows before saving. */
  filterMetadata(
    metadata: object[],
    keys: string[],
    extra?: unknown,
  ): {
    val?: number;
    on?: number;
    isAutomationEnabled?: boolean | null;
    [key: string]: unknown;
  }[];
}

interface VillageTab {
  getVillageTitle(): string;
  visible: boolean;
  evaluateLocks(): boolean;
  updateTab(): void;
}

interface GamePage {
  devMode: boolean;
  /** Append a message to the game log. */
  msg(message: string, type?: string, tag?: string, noBullet?: boolean): void;
  server: Server;
  telemetry: Telemetry;
  lastBackup: number;
  villageTab: VillageTab;
  isLocalhost: boolean;
  fps: {
    ms: number;
    avg: number;
    avg0: number;
    avg1: number;
    avg2: number;
    avg3: number;
    avg4: number;
  };
  /** Per-tick refresh hook for the shared #tooltip, set by UIUtils.attachTooltip. */
  tooltipUpdateFunc: (() => void) | null;
  /** The node the shared #tooltip is currently attached to. */
  tooltipOwnerDomNode: HTMLElement | null;
  /** Names of the prices of the currently selected building. */
  getRequiredResources(selectedBuilding: Building | null): string[];
  selectedBuilding: Building | null;
  /** Cached global effect value, 0 when absent. */
  getEffect(effectName: string): number;
  getEffectDisplayParams(
    effectName: string,
    effectValue: number | undefined,
    showIfZero: boolean,
  ): EffectDisplayParams | null;
  /** True while a read-only save preview is on screen. */
  isReadOnly(): boolean;
  getFeatureFlag(flagId: string): boolean;
  science: ScienceManager;
  challenges: ChallengesManager;
  prestige: PrestigeManager;
  /** True while the iron-will challenge is running (no kittens, no housing). */
  ironWill: boolean;
  /** Whether the per-challenge effects panels are shown. */
  detailedChallengeInfo?: boolean;
  /** Seeded PRNG (0..maxExclusive). */
  rand(maxExclusive: number): number;
  upgrade(list: Record<string, unknown[]>): void;
  /** Unlocks buildings/techs/etc by type-keyed name lists; mutates metadata. */
  unlock(list: Record<string, unknown[]>): void;
  unlock(list: unknown): void;
  upgrade(list: unknown): void;
  religion: ReligionManager;
  winterCatnipPerTick: number;
  /** Send all kittens without a job hunting; consumes catpower. */
  huntAll(event: Event): void;
  sacrificeAllUnicorns(event: Event): void;
  /** Move praised faith into the worship pool. */
  praise(event: Event): void;
  getResCraftRatio(name: string): number;
  /** Craft `value` batches of the resource, paying prices. */
  craft(resName: string, value: number): void;
  /** Craft as many batches as the stock affords. */
  craftAll(resName: string): void;
  opts: GameOptions;

  workshop: WorkshopManager;
  diplomacy: DiplomacyManager;
  village: VillageManager;
  calendar: CalendarManager;
  ui: UIManager;
  resPool: ResourcePool;
  bld: BuildingManager;
  space: SpaceManager;
  time: TimeManager;
  stats: StatsManager;
  achievements: AchievementsManager;

  /** Attach the shared per-tick resource tooltip to a rendered row cell. */
  attachResourceTooltip(container: HTMLElement, resRef: GameResource): void;
  getResourcePerTick(resName: string, withConversion: boolean): number;
  getTicksPerSecondUI(): number;
  getResourcePerTickConvertion(resName: string): number;
  getDisplayValueExt(
    value: number,
    prefix?: boolean,
    usePerTickHack?: boolean,
    precision?: number,
    postfix?: boolean,
  ): string;
  getResourcePerDay(resName: string): number;
  getResourceOnYearProduction(resName: string): number;
  toDisplayPercentage(
    percentage: number,
    precision?: number,
    precisionFixed?: boolean,
  ): string;
}

/** The booted game (implicit global from index.html's initGame). */
declare const game: GamePage;
declare const gamePage: GamePage;
