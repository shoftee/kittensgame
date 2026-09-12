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
}

interface GamePop {
  job: string?;
  color?: number;
  variety?: number;
  fakeColor?: number;
  fakeVariety?: number;
}

interface Building {
  on: number;
  val: number;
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

interface Race {
  pinned: boolean;
  title: string;
  buys: GameResource[];
  sells: GameResource[];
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
  researched: boolean;
}

interface ScienceManager {
  /** Metadata lookup; undefined when the id is unknown. */
  get(researchId: string): Tech | undefined;
}

interface ChallengesManager {
  isActive(challengeId: string): boolean;
}

interface Pact {
  val: number;
}

interface ReligionManager {
  faith: number;
  getHasUnlockedUnicornSacrifice(): boolean;
  getAvailableUnicornSacrifices(): number;
  getPact(pactId: string): Pact;
}

interface Stat {
  name: string;
  title: string;
  val: number | string;
  unlocked: boolean;
}

interface StatGroup {
  title: string;
  group: Stat[];
}

interface StatsManager {
  statGroups: StatGroup[];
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
}

interface GameOptions {
  highlightUnavailable: boolean;
  usePercentageConsumptionValues: boolean;
  usePerSecondValues: boolean;
  usePercentageResourceValues: boolean;
  /** Hides the pollution toolbar icon (setting: "This one is a lie"). */
  disablePollution: boolean;
}

interface WorkshopManager {
  /** Engineers assigned to this craft, 0 when none. */
  getEffectEngineer(resName: string, afterCraft?: boolean): number;
  getCraftPrice(recipe: CraftRecipe): ResourcePrice[];
  getCraftAllCount(craftName: string): number;
  getCraft(craftName: string): CraftRecipe;
}

interface DiplomacyManager {
  races: Race[];
  tradeAll(race: Race): void;
}

interface VillageManager {
  getKittens(): number;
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
  /** Metadata lookup; undefined when the job name is unknown. */
  getJob(jobName: string): Job | undefined;
  loadoutController: {
    loadouts: Loadout[];
  };
}

interface CalendarManager {
  festivalDays: number;
  daysPerSeason: number;
  ticksPerDay: number;
  getCurSeason(): Season;
  getWeatherMod(res: GameResource): number;
  day: number;
}

interface UIManager {
  confirm(
    title: string,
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
}

interface BuildingManager {
  cathPollution: number;
  getPollutionLevelBase(): number;
  getEquilibriumPollution(): number;
  getPollutionLevel(basePolution?: number): number;
  cathPollutionPerTick: number;
  get(name: string): Building;
}

interface SpaceManager {
  getBuilding(name: string): Building;
  getPlanet(name: string): Planet;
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
}

interface VillageTab {
  getVillageTitle(): string;
}

interface Game {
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
  /** True while a read-only save preview is on screen. */
  isReadOnly(): boolean;
  getFeatureFlag(flagId: string): boolean;
  science: ScienceManager;
  challenges: ChallengesManager;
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
}

/** The booted game (implicit global from index.html's initGame). */
declare const game: Game;
declare const gamePage: Game;
