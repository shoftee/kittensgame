// Game model types: the classic game's mutable surfaces the typed src/
// components read and call into. Ambient automatically (no imports here).

type ResourceName =
  | "catnip"
  | "wood"
  | "minerals"
  | "coal"
  | "iron"
  | "titanium"
  | "gold"
  | "oil"
  | "uranium"
  | "unobtainium"
  | "antimatter"
  | "manpower"
  | "science"
  | "culture"
  | "faith"
  | "kittens"
  | "zebras"
  | "starchart"
  | "temporalFlux"
  | "gflops"
  | "hashrates"
  | "furs"
  | "ivory"
  | "spice"
  | "unicorns"
  | "alicorn"
  | "necrocorn"
  | "tears"
  | "karma"
  | "paragon"
  | "burnedParagon"
  | "timeCrystal"
  | "sorrow"
  | "relic"
  | "void"
  | "elderBox"
  | "wrappingPaper"
  | "blackcoin"
  | "bloodstone"
  | "tMythril"
  | "beam"
  | "slab"
  | "plate"
  | "steel"
  | "concrate"
  | "gear"
  | "alloy"
  | "eludium"
  | "scaffold"
  | "ship"
  | "tanker"
  | "kerosene"
  | "plastic"
  | "microchip"
  | "parchment"
  | "manuscript"
  | "compedium"
  | "blueprint"
  | "thorium"
  | "megalith";

type CraftName =
  | "wood"
  | "beam"
  | "slab"
  | "plate"
  | "steel"
  | "concrate"
  | "gear"
  | "alloy"
  | "eludium"
  | "scaffold"
  | "ship"
  | "tanker"
  | "kerosene"
  | "plastic"
  | "microchip"
  | "parchment"
  | "manuscript"
  | "compedium"
  | "blueprint"
  | "thorium"
  | "megalith"
  | "bloodstone"
  | "tMythril";

type PseudoResourceName = "worship" | "epiphany" | "necrocornDeficit";

/**
 * A religion currency rendered in the resource table. Built fresh on each
 * getPseudoResources() call and absent from resourceMap, so resPool.get()
 * never returns one and ResourceName does not cover it.
 */
interface PseudoResource extends Omit<GameResource, "name"> {
  name: PseudoResourceName;
}

interface GameResource {
  name: ResourceName;
  visible: boolean;
  unlocked: boolean;
  maxValue: number;
  calculatePerDay: number;
  calculateOnYear: number;
  /** One row of the resources.js resource table. */
  type: "common" | "uncommon" | "rare" | "exotic";
  color: string;
  style: React.CSSProperties;
  value: number;
  isHidden: boolean;
  title: string;
  craftable?: boolean;
  isHiddenFromCrafting: boolean;
  aiCanDestroy: boolean;
  /**
   * Craft-leader tag; getCraftRatio feeds it to getEffectLeader, which
   * matches it against the leader's trait name.
   */
  tag?: "baseMetal" | "chemist" | "metallurgist";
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
  isNotRefundable?: boolean;
}

interface GamePopTrait {
  name:
    | "scientist"
    | "manager"
    | "engineer"
    | "merchant"
    | "wise"
    | "metallurgist"
    | "chemist"
    | "none";
  title: string;
}

interface GamePop {
  name: string;
  surname?: string;
  age?: number;
  trait: GamePopTrait;
  exp: number;
  rand(length: number): number;
  isLeader: boolean;
  /** Job name; null while the kitten is jobless (village.js unassigns). */
  job: string | null;
  /** Skill exp dict keyed by job name ({woodcutter: 100}). */
  skills: Record<string, number>;
  /** Promotion tier; 0 is unranked (village.js initializes rank = 0). */
  rank: number;
  /** Craft this engineer specialises in (workshop.js). */
  engineerSpeciality?: CraftName | null;
  favorite?: boolean;
  color?: number;
  variety?: number;
  fakeColor?: number;
  fakeVariety?: number;
  /** Display stand-in while the fractured pact hides the kittens (village name span). */
  fakeName?: string;
  randTimer?: number;
  combatExp?: number;
  save(compress: boolean, jobNames: string[]): unknown;
}

type BuildingName =
  | "field"
  | "pasture"
  | "aqueduct"
  | "hut"
  | "logHouse"
  | "mansion"
  | "library"
  | "academy"
  | "observatory"
  | "biolab"
  | "barn"
  | "warehouse"
  | "harbor"
  | "mine"
  | "quarry"
  | "smelter"
  | "calciner"
  | "steamworks"
  | "magneto"
  | "lumberMill"
  | "oilWell"
  | "workshop"
  | "factory"
  | "reactor"
  | "accelerator"
  | "tradepost"
  | "mint"
  | "brewery"
  | "amphitheatre"
  | "chapel"
  | "temple"
  | "unicornPasture"
  | "ziggurat"
  | "chronosphere"
  | "aiCore"
  | "zebraOutpost"
  | "zebraWorkshop"
  | "zebraForge"
  | "stasisPod"
  | "ivoryTemple"
  | SpaceBuildingName;

type SpaceBuildingName =
  | "spaceElevator"
  | "sattelite"
  | "spaceStation"
  | "moonOutpost"
  | "moonBase"
  | "planetCracker"
  | "hydrofracturer"
  | "spiceRefinery"
  | "researchVessel"
  | "orbitalArray"
  | "sunlifter"
  | "containmentChamber"
  | "heatsink"
  | "sunforge"
  | "cryostation"
  | "spaceBeacon"
  | "terraformingStation"
  | "hydroponics"
  | "hrHarvester"
  | "navigationRelay"
  | "spaceShuttle"
  | "entangler"
  | "tectonic"
  | "moltenCore";

/**
 * The common fields of one js/buildings.js buildingsData row, verified
 * against the table and its writers; the schema comment above buildingsData
 * documents these plus the per-row one-off hooks (see below).
 */
interface Building {
  name: BuildingName;
  label?: string;
  description?: string;
  flavor?: string;
  /** Player-visible toggle state (huts, minary...). Absent on table rows until resetState. */
  on?: number;
  /** Mirrors `on` for buildings without a fixed price ratio. Absent on table rows until resetState. */
  val?: number;
  prices?: ResourcePrice[];
  priceRatio?: number;
  effects?: Record<string, number>;
  /** Summed effect row the base controller recomputes per tick. */
  totalEffectsCached?: Record<string, number>;
  unlocked?: boolean;
  /** Tab unlock chain flag; distinct from `unlocked`. */
  unlockable?: boolean;
  effectsCalculated?: Record<string, number>;
  defaultUnlockable?: boolean;
  /** Fraction of prices kept in stock before auto-revealing the button. */
  unlockRatio?: number;
  /** Staged buildings: field→pasture/solarfarm, library→academy, ... */
  stages?: BuildingStage[];
  stage?: number;
  jammed?: boolean;
  /** Steamworks-family toggle state; null until first unlocked. */
  isAutomationEnabled?: boolean | null;
  almostLimited?: boolean;
  /** Marks dynamic pricing (calciner, workshop chains); read by getBuildingExt users. */
  priceRules?: boolean;
  getMaxPhantoms?(self: Building, game: GamePage): number;
  getPhantomMagnetos?(self: Building, game: GamePage): number;
  zebraRequired?: number;
  fewZebrasPrices?: ResourcePrice[];
  /** Per-tick hook for self-modifying buildings (magnetos, factories). */
  action?(self: Building, game: GamePage): void;
  /** Separated effect refresh (aiCore, timeBoilers, hydroponics). */
  updateEffects?(self: Building, game: GamePage): void;
  /** Upgrades/prices recompute for tears/zebras/etc. */
  calculateEffects?(self: Building, game: GamePage): void;
  calculateEnergyProduction?(game: GamePage, season: number): number;
  basicProductionCalculation?(self: Building, game: GamePage): void;
  steelProductionCalculation?(
    self: Building,
    game: GamePage,
    calledByAction?: boolean,
  ): number;
  canSell?(self: Building, game: GamePage): boolean;
  /** Tech names gating the building's availability; false means never auto-unlock. */
  requiredTech?: string[] | false;
  /** Feed GamePage.unlock at each construction. */
  unlocks?: Record<string, string[]>;
  /** Feed GamePage.upgrade at each construction. */
  upgrades?: Record<string, string[]>;
  /** Automatic: player may set `on` anywhere between 0 and val. */
  togglable?: boolean;
  /** Automatic: player may toggle `on` between exactly 0 and val. */
  togglableOnOff?: boolean;
  /** UI flag for conversion action buildings. */
  lackResConvert?: boolean;
  /** First construction ends the Iron Will run. */
  breakIronWill?: boolean;
  /** Research-button behavior instead of stackable. */
  noStackable?: boolean;
  /** scheme/threshold pair feeding ui.unlockScheme. */
  unlockScheme?: { name: string; threshold: number };
}

/** One entry of a staged building's stages table. */
interface BuildingStage {
  label: string;
  description?: string;
  flavor?: string;
  prices?: ResourcePrice[];
  priceRatio?: number;
  effects?: Record<string, number>;
  stageUnlocked?: boolean;
  unlockRatio?: number;
  unlockScheme?: { name: string; threshold: number };
  priceRules?: boolean;
  isAutomationEnabled?: boolean | null;
  togglable?: boolean;
  calculateEnergyProduction?(game: GamePage, season: number): number;
  /** Replaces the building's calculateEffects for this stage. */
  calculateEffects?(self: BuildingStage, game: GamePage): void;
}

type StagedBuildingName =
  "pasture" | "aqueduct" | "library" | "warehouse" | "amphitheatre";

interface StagedBuilding extends Building {
  name: StagedBuildingName;
  stages: BuildingStage[];
  stage: number;
}

interface SpaceBuilding extends Building {
  name: SpaceBuildingName;
  tooltipNameMobile?: boolean;
}

/** The meta-cache wrapper getBuildingExt returns (classes.BuildingMeta). */
interface BuildingExt {
  meta: Building;
  /** BuildingMeta wrapper lookup (js/buildings.js classes.Metadata#getMeta). */
  getMeta(): Building;
  get(attr: string): any;
  set(attr: string, value: unknown): void;
}

type PlanetName =
  | "cath"
  | "moon"
  | "dune"
  | "piscine"
  | "helios"
  | "terminus"
  | "kairo"
  | "yarn"
  | "umbra"
  | "charon"
  | "centaurusSystem"
  | "furthestRing";

interface Planet {
  name: PlanetName;
  label: string;
  routeDays: number;
  /** Route days restored by resetState; captured at construction. */
  routeDaysDefault?: number;
  /** True once the planet has been sent a mission. Set by resetState. */
  reached?: boolean;
  /** Set by resetState. */
  unlocked?: boolean;
  buildings?: SpaceBuilding[];
  /** One-off hook fired while the planet table is walked (cath). */
  calculateEffects?(self: Planet, game: GamePage): void;
}

interface Season {
  name: "spring" | "summer" | "autumn" | "winter";
  modifiers: Record<string, number>;
}

interface Fauna {
  hp: number;
  maxHp: number;
  prevHp?: number;
  title: string;
  level: string;
  atk: number;
  def: number;
  agi: number;
  str: number;
  spd: number;
}

/** Result of getBiome: a named map region. */
interface Biome {
  name: BiomeName;
  title: string;
  desc: string;
  /** Exploration progress points; set once the biome is first explored. */
  cp?: number;
  /** Total biome levels built, 0 while none bought. */
  val?: number;
  /** Levels currently active. */
  on?: number;
  unlocked: boolean;
  /** Lore lines keyed by the level that reveals them. */
  lore?: Record<number, string>;
  /** Active fauna spawns; empty until the map tick populates them. */
  fauna?: Fauna[];
}

/** The expedition squad readout (js/village.js Map.squad). */
interface Squad {
  level: number;
  hp: number;
  prevHp?: number;
  efficiency?: number;
  atk: number;
  def: number;
  agi: number;
  str: number;
  spd?: number;
}

/** Biome names, one per js/village.js Map.biomes row. */
type BiomeName =
  | "village"
  | "plains"
  | "hills"
  | "forest"
  | "boneForest"
  | "rainForest"
  | "mountain"
  | "volcano"
  | "desert"
  | "bloodDesert"
  | "swamp"
  | "cath"
  | "redmoon";

/** The expedition map state (js/village.js Map). */
interface VillageMap {
  /** Last explored biome; null before the first expedition. */
  lastBiome: BiomeName | null;
  /** Biome under exploration; null unless an expedition is underway. */
  currentBiome: BiomeName | null;
  squad: Squad;
  /** Map aggregations (js/village.js Map.maps); biome id lists. */
  maps: {
    name: string;
    title: string;
    description: string;
    biomes: string[];
    unlocked?: boolean;
    /** getBiomes row cache for this aggregation (any[]: evolving inference). */
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    biomeCached?: any[];
  }[];
  activeMapId: string;
  /** Supply depot level; scales the Upgrade HQ price. */
  hqLevel: number;
  /** Current expedition stamina. */
  energy: number;
  getMap(name: string): VillageMap["maps"][number] | undefined;
  setMap(mapId: string): void;
  getBiomes(): Biome[];
  toLevel(biome: Biome): number;
  getCPPerTick(biome: Biome): number;
  getHitRate(src: Squad | Fauna, tgt: Fauna | Squad): number;
  updateSquadStats(): void;
  getMaxHP(): number;
  getMaxEnergy(): number;
  updateEffectCached(): void;
}

/** One sell offer on a race (diplomacy.js race tables). */
interface SellOptions {
  name: ResourceName;
  value: number;
  /** Base trade chance before ambassadors/embassies; season-shifted. */
  chance: number;
  width?: number;
  minLevel?: number;
  seasons?: Record<string, number>;
}

/** Race names, one per js/diplomacy.js DiplomacyManager.races row. */
type DiplomacyRaceId =
  | "lizards"
  | "sharks"
  | "griffins"
  | "nagas"
  | "zebras"
  | "spiders"
  | "dragons"
  | "leviathans";

/** Policy names, one per js/science.js ScienceManager.policies row. */
type PolicyId =
  | "liberty"
  | "tradition"
  | "monarchy"
  | "authocracy"
  | "republic"
  | "socialism"
  | "scientificCommunism"
  | "liberalism"
  | "communism"
  | "fascism"
  | "technocracy"
  | "theocracy"
  | "expansionism"
  | "transkittenism"
  | "necrocracy"
  | "radicalXenophobia"
  | "diplomacy"
  | "isolationism"
  | "zebraRelationsAppeasement"
  | "zebraRelationsBellicosity"
  | "knowledgeSharing"
  | "culturalExchange"
  | "bigStickPolicy"
  | "cityOnAHill"
  | "outerSpaceTreaty"
  | "militarizeSpace"
  | "lizardRelationsEcologists"
  | "lizardRelationsPriests"
  | "lizardRelationsDiplomats"
  | "sharkRelationsScribes"
  | "sharkRelationsMerchants"
  | "sharkRelationsBotanists"
  | "griffinRelationsMetallurgists"
  | "griffinRelationsScouts"
  | "griffinRelationsMachinists"
  | "nagaRelationsMasons"
  | "nagaRelationsCultists"
  | "nagaRelationsArchitects"
  | "spiderRelationsGeologists"
  | "spiderRelationsChemists"
  | "spiderRelationsPaleontologists"
  | "dragonRelationsPhysicists"
  | "dragonRelationsAstrologers"
  | "dragonRelationsDynamicists"
  | "stoicism"
  | "epicurianism"
  | "carnivale"
  | "extravagance"
  | "rationing"
  | "frugality"
  | "rationality"
  | "mysticism"
  | "stripMining"
  | "clearCutting"
  | "environmentalism"
  | "sustainability"
  | "fullIndustrialization"
  | "conservation"
  | "openWoodlands"
  | "cryochamberExtraction"
  | "terraformingInsight"
  | "spaceBasedTerraforming"
  | "clearSkies"
  | "siphoning"
  | "feedingFrenzy"
  | "upfrontPayment";

/** Tech names, one per js/science.js ScienceManager.techs row. */
type TechId =
  | "calendar"
  | "agriculture"
  | "archery"
  | "mining"
  | "metal"
  | "animal"
  | "brewery"
  | "civil"
  | "math"
  | "construction"
  | "engineering"
  | "currency"
  | "writing"
  | "philosophy"
  | "machinery"
  | "steel"
  | "theology"
  | "astronomy"
  | "navigation"
  | "architecture"
  | "physics"
  | "metaphysics"
  | "chemistry"
  | "acoustics"
  | "drama"
  | "archeology"
  | "electricity"
  | "biology"
  | "biochemistry"
  | "genetics"
  | "industrialization"
  | "mechanization"
  | "metalurgy"
  | "combustion"
  | "ecology"
  | "electronics"
  | "robotics"
  | "ai"
  | "quantumCryptography"
  | "blackchain"
  | "nuclearFission"
  | "rocketry"
  | "oilProcessing"
  | "sattelites"
  | "orbitalEngineering"
  | "thorium"
  | "exogeology"
  | "advExogeology"
  | "nanotechnology"
  | "superconductors"
  | "antimatter"
  | "terraformation"
  | "hydroponics"
  | "exogeophysics"
  | "particlePhysics"
  | "dimensionalPhysics"
  | "artificialGravity"
  | "chronophysics"
  | "tachyonTheory"
  | "cryptotheology"
  | "voidSpace"
  | "paradoxalKnowledge";

interface Race {
  name: DiplomacyRaceId;
  title: string;
  pinned: boolean;
  /** Excluded from random unlocks; reachable only through their own gates. */
  hidden?: boolean;
  /** Price-shaped rows ({name, val}); [0] is the caravan cost resource. */
  buys: ResourcePrice[];
  sells: SellOptions[];
  unlocked: boolean;
  /** Absent for leviathans, which cannot hold an embassy. */
  embassyPrices?: ResourcePrice[];
  /** Unlocked on the first successful trade (zebras, leviathans). */
  unlocks?: {
    policies: PolicyId[];
  };
  /** Relation value in [-1, 1]; see DiplomacyManager.getFinalStanding. */
  standing: number;
  embassyLevel: number;
  /** Leviathans only: trade charge accumulated by feeding the elders. */
  energy?: number;
  /** Leviathans only: days until they leave; 0 while absent. */
  duration: number;
  /** Leviathans only: pin the elders automatically on arrival. */
  autoPinned?: boolean;
  collapsed: boolean;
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
  /** True for the toggleable preset loadouts. */
  isDefault?: boolean;
  /** Leader trait snapshot; null while the loadout stores none. */
  leaderTrait?: GamePopTrait;
  /** Leader's job name, saved with the loadout. */
  leaderJob?: JobName | null;
  /** Job snapshot rows ({name, value}) captured by saveLoadout. */
  jobs: { name: JobName; value: number }[];
  /** Engineer craft snapshot rows ({craft, value}); tier is set at assign time. */
  engineerJobs: { craft: CraftName; value: number; tier?: number }[];
  setLoadout(setLeader?: boolean): void;
  saveLoadout(setDefault?: boolean): void;
  renameLoadout(): void;
  getLoadoutJobsSum(): number;
  getLoadoutEngineerJobsSum(): number;
}

interface CraftRecipe {
  name: CraftName;
  label?: string;
  description?: string;
  unlocked?: boolean;
  /** Engineers assigned to this craft. */
  value?: number;
  /** Auto-craft progress, 0..1 (workshop.fastforward). */
  progress?: number;
  progressHandicap?: number;
  /** Craft tier; drives the tX craft-ratio bonuses shown under mechanization. */
  tier?: number;
  /** Cached storage-limit flags maintained by craftByEngineers. */
  isLimited?: boolean;
  isLimitedAmt?: boolean;
  prices?: ResourcePrice[];
  ignoreBonuses?: boolean;
  upgrades?: Record<string, string[]>;
}

interface ResourcePrice {
  name: ResourceName;
  val: number;
  multPriceRatio?: number;
}

/** A sparse per-resource amount map, as a trade yield or its undo record. */
type ResourceAmounts = Partial<Record<ResourceName, number>>;

/** Per-job production modifiers, e.g. { wood: 0.018 } for woodcutters. */
type JobModifiers = Record<string, number>;

/** Job names, one per js/village.js jobs row. */
type JobName =
  | "woodcutter"
  | "farmer"
  | "scholar"
  | "hunter"
  | "miner"
  | "priest"
  | "geologist"
  | "engineer"
  | "ambassador";

/**
 * The TabManager base class (ES class in src/managers/TabManager.ts); every
 * js/<x>.js manager inherits it. game/updateEffectCached/filterMetadata
 * are inherited surface; the save-blob accessors are not on the base class -
 * every manager implements its own, all with the same SaveData shape.
 */
interface TabManager {
  game: GamePage;
  id: string;
  updateEffectCached(): void;
  save(saveData: SaveData): void;
  load(saveData: SaveData): void;
  /** Copies only the listed keys out of metadata rows before saving. */
  filterMetadata(
    metadata: object[],
    keys: string[],
    replacer?: MetadataReplacer,
  ): FilteredMetadata[];
  /** Copies the saved fields back onto the live metadata rows. */
  loadMetadata(
    metadata: object[],
    savedMetadata: object[],
    metaId?: string,
  ): void;
  /** Collapse-state mirror, keyed by panel title; written by registerPanel's onToggle hook. */
  panelData: Record<string, { collapsed: boolean }>;
  /**
   * Registers a panel with the manager. When panels are toggled, panel.onToggle will be called.
   */
  registerPanel(id: string, panel: Panel): void;
}

interface Job {
  name: JobName;
  title: string;
  description?: string;
  modifiers: JobModifiers;
  /** Kittens currently assigned. */
  value: number;
  unlocked: boolean;
  defaultUnlocked?: boolean;
  flavor?: string;
  /** Conversion-jobs flag feeding the bldlackResConvert button class. */
  lackResConvert?: boolean;
  /** Recomputes modifiers for unlock-driven jobs (scholar, priest...). */
  calculateEffects?(self: Job, game: GamePage): void;
  evaluateLocks?(game: GamePage): boolean;
}

/** Metadata-row signal fed to GamePage.unlock / GamePage.upgrade; "stages" rows are {bld, stage} pairs. */
type MetaSignal = string | { bld: StagedBuildingName; stage: number };

/** science.get(id): tech metadata; researched gates unlocks. */
interface Tech {
  name: TechId;
  label: string;
  description: string;
  effectDesc: string;
  flavor?: string;
  researched: boolean;
  unlocked?: boolean;
  prices?: ResourcePrice[];
  effects?: Record<string, number>;
  unlocks?: Record<string, MetaSignal[]>;
  upgrades?: Record<string, string[]>;
  /** Fires on research and again on load while researched. */
  handler?(game: GamePage): void;
}

interface Policy {
  name: PolicyId;
  label: string;
  description: string;
  researched: boolean;
  unlocked?: boolean;
  blocked: boolean;
  blocks: PolicyId[];
  prices: ResourcePrice[];
  requiredLeaderJob?: string;
  onResearch?(game: GamePage): void;
  /** Policies re-describe themselves from the live game state. */
  calculateEffects?(self: Policy, game: GamePage): void;
  evaluateLocks?(game: GamePage): boolean;
  /** Relation policies recompute this on each description render. */
  lastCalculatedBonus?: number;
  /** Absent on the policies whose effects live elsewhere (e.g. the scribes). */
  effects?: Record<string, number>;
  unlocks?: Record<string, MetaSignal[]>;
  upgrades?: Record<string, string[]>;
  isRelation?: boolean;
}

interface ScienceManager extends TabManager {
  techs: Tech[];
  policies: Policy[];
  /** Panel filter flags (panel checkbox state). */
  hideResearched?: boolean;
  policyToggleResearched?: boolean;
  policyToggleBlocked?: boolean;
  /** Metadata lookup. Call sites only pass defined ids; unknown ids are a bug. */
  get(researchId: TechId): Tech;
  get(researchId: string): Tech | undefined;
  /** Metadata lookup over policies; undefined when the id is unknown. */
  getPolicy(policyId: PolicyId): Policy;
  getPolicy(policyId: string): Policy | undefined;
  getPrices(tech: Tech): ResourcePrice[];
  /** Unlocks every Relations policy, gated on the diplomacy perk. */
  unlockRelations(): void;
}

interface ChallengesManager extends TabManager {
  isActive(challengeId: string): boolean;
  challenges: Challenge[];
  reserves: ReservesManager;
  getChallenge(challengeId: "unicornTears"): UnicornTearsChallenge;
  getChallenge(challengeId: string): Challenge;
  anyChallengeActive(): boolean;
  getCountPending(): number;
  getCountCompletions(): number;
  applyPending(isIronWillPending?: boolean): void;
  update(): void;
  onRunReset(): void;
}

interface Challenge {
  name: string;
  label: string;
  description: string;
  effectDesc?: string;
  flavor?: string;
  /** State flags are absent from the data literals and assigned by resetStateStackable. */
  unlocked?: boolean;
  pending?: boolean;
  active?: boolean;
  researched?: boolean;
  on?: number;
  /** Effect values for the current active/inactive state, written by calculateEffects. */
  effects?: Record<string, number>;
  /** Per-effect values as of the last updateEffectCached pass; empty before the challenge is entered. */
  totalEffectsCached?: Record<string, number>;
  defaultUnlocked?: boolean;
  upgrades?: Record<string, string[]>;
  unlocks?: Record<string, string[]>;
  stackOptions?: Record<
    string,
    { noStack?: boolean; LDRLimit?: number; capMagnitude?: number }
  >;
  reserveDelay?: boolean;
  leviEnergyToUnlock?: number;
  calculateEffects?(self: Challenge, game: GamePage): void;
  checkCompletionCondition?(game: GamePage): boolean;
  checkCompletionConditionOnReset?(game: GamePage): boolean;
  actionOnCompletion?(game: GamePage): void;
  updateTradeKnowledgeRatio?(self: Challenge, game: GamePage): void;
  findRuins?(self: Challenge, game: GamePage): void;
  /** Pacifism only: completed-pacifism trade ratio bonus; 0 while inactive. */
  getTradeBonusEffect?(game: GamePage): number;
  /** Unicorn Tears only: weighted-price helpers used by its price rules. */
  sumPricesWeighted?(prices: ResourcePrice[]): number;
  _getResWeight?(resName: string): number;
  resWeights?: Record<string, number>;
}

interface UnicornTearsChallenge extends Challenge {
  sumPricesWeighted(prices: ResourcePrice[]): number;
}

interface Panel {
  collapsed: boolean;
  onToggle(collapsed: boolean): void;
}

interface ReservesManager {
  /**
   * Amount per reserved resource; number-typed because the only writer is
   * calculateReserveResources, but loaded unvalidated from the save file.
   */
  reserveResources: Record<string, number>;
  reserveKittens: GamePop[];
  reserveCryochambers: number;
  reservesExist(): boolean;
  addReserves(): void;
}

interface EffectDisplayParams {
  displayEffectName: string;
  displayEffectValue: string;
}

interface PactEffects {
  [key: string]: number;
  pactsAvailable: number;
  necrocornPerDay?: number;
  umbraBoostRatio?: number;
  pyramidGlobalResourceRatio?: number;
  pyramidGlobalProductionRatio?: number;
  pyramidFaithRatio?: number;
  pactcraftRatio?: number; // TODO: fix capitalization
  pacttimeRatio?: number; // TODO: fix capitalization
  pactFaithRatio?: number;
  pactPerYearRatio?: number;
  pactUniversalKnowHow?: number;
  pactDeficitRecoveryRatio?: number;
  pactBlackLibraryBoost?: number;
  pactGlobalResourceRatio?: number;
  pactGlobalProductionRatio?: number;
  pactSpaceCompendiumRatio?: number;
  //"cathPollutionPerTickCon" : number;
}

type PactName =
  | "pactOfCleansing"
  | "pactOfDestruction"
  | "pactOfExtermination"
  | "pactOfPurity"
  | "pactOfArcane"
  | "pactOfChronicler"
  | "fractured";

interface Pact extends MetadataSource {
  name: PactName;
  label: string;
  description: string;
  effects: PactEffects;
  unlocked: boolean;
  researched?: boolean;
  prices: ResourcePrice[];
  effects: PactEffects;
  calculateEffects(self: Pact, game: GamePage): void;
  unlocks?: Record<string, string[]>;
  val: number;
  on: number;
  limitBuild?: number;
  notAddDeficit?: boolean;
  priceRatio?: number;
  evaluateLocks?(game: GamePage): boolean;
  special?: boolean;
  upgrades?: Record<string, string[]>;
  breakIronWill?: boolean;
  unlockScheme?: { name: string; threshold: number };
  updateEffects?(self: Pact, game: GamePage): void;
  updatePreDeficitEffects?(game: GamePage): void;
}

/** The pact-table holder on ReligionManager (js/religion.js PactsManager). */
interface PactsManager {
  pacts: Pact[];
  necrocornDeficit: number;
  fractureNecrocornDeficit: number;
  countActivePacts(): number;
  getDebtPaymentPrice(): number;
  canPayDebt(): boolean;
  payDebt(): void;
  getNecrocornDeficitConsumptionModifier(): number;
  getPactsTextSum(): string;
  getPactsTextDeficit(): string;
  getPactsTextKarmaPunishment(): string;
}

/**
 * filterMetadata's third parameter (core.js): a per-field serializer hook.
 * Returning undefined drops the field from the saved copy.
 */
type MetadataReplacer = (key: string, value: unknown) => unknown;

/** What a single batch of a conversion gains. */
interface ResourceConversionGain {
  gainResName: string;
  gainPerBatch: number;
}

/** What a conversion spends, and what a single batch of it gains. */
interface ResourceConversionCost extends ResourceConversionGain {
  spendResName: string;
  spendResVal: number;
}

/** The messages a conversion reports itself with. */
interface ResourceConversionLog {
  overcapMsgID?: string;
  logTextID: string;
  logfilterID: string;
}

interface ReligionManager extends TabManager {
  faith: number;
  faithRatio: number;
  activeHolyGenocide: number;
  turnHGOff(): void;
  getHasUnlockedUnicornSacrifice(): boolean;
  sacrificeUnicornsToTarget(amount: number): void;
  getPact(pactId: PactName): Pact;
  getPact(pactId: string): Pact | undefined;
  praise(event?: Event): void;
  update(): void;
  resetFaith(bonusRatio: number, withConfirmation?: boolean): void;
  transcend(): void;
  _getTranscendNextPrice(): number;
  /** The conversion engine the ziggurat transform buttons delegate to. */
  _getCanAfford(conversion: ResourceConversionCost): number;
  _convert(
    conversion: ResourceConversionCost,
    amt: number,
    log: ResourceConversionLog,
  ): boolean;
  getRU(id: ReligionUpgradeName): ReligionUpgradeMetadata;
  getRU(id: string): ReligionUpgradeMetadata | undefined;
  getApocryphaResetBonus(bonusRatio?: number): number;
  getApocryphaBonus(): number;
  getSolarRevolutionRatio(): number;
  getHGScalingBonus(): number;
  /** PactsManager back-reference (js/religion.js owns the pact tables). */
  pactsManager: PactsManager;
  corruption: number;
  transcendenceTier: number;
  transcendenceUpgrades: TranscendenceUpgradeMetadata[];
  zigguratUpgrades: ZigguratUpgradeMetadata[];
  religionUpgrades: ReligionUpgradeMetadata[];
  getZU(id: ZigguratUpgradeName): ZigguratUpgradeMetadata;
  getZU(id: string): ZigguratUpgradeMetadata | undefined;
  getTU(id: TranscendenceUpgradeName): TranscendenceUpgradeMetadata;
  getTU(id: string): TranscendenceUpgradeMetadata | undefined;
  getCorruptionPerTick(pretendExistNecrocorn?: boolean): number;
  corruptionCached: CorruptionCache | null;
}

/** One row of the js/village.js Kitten.traits table. */
interface Trait {
  name:
    | "scientist"
    | "manager"
    | "engineer"
    | "merchant"
    | "wise"
    | "metallurgist"
    | "chemist"
    | "none";
  title: string;
}

/**
 * Generic upgrade metadata row as stored in the religion/time/space tables
 * (zigguratUpgrades, religionUpgrades, transcendenceUpgrades, voidspace,
 * chronoforge). Every table carries name/val/on; the rest is per-family.
 * getMeta-lookups return undefined when the id is unknown.
 */
type PerkName =
  | "adjustmentBureau"
  | "alicornmancy"
  | "ambassadors"
  | "anachronomancy"
  | "ascoh"
  | "astromancy"
  | "binah"
  | "blackCodex"
  | "carnivals"
  | "chesed"
  | "chokhmah"
  | "chronomancy"
  | "codexAgrum"
  | "codexLeviathanianus"
  | "codexLogos"
  | "codexVox"
  | "diplomacy"
  | "divineProportion"
  | "engeneering"
  | "gevurah"
  | "goldenRatio"
  | "hod"
  | "keter"
  | "malkuth"
  | "megalomania"
  | "navigationDiplomacy"
  | "netzach"
  | "numerology"
  | "numeromancy"
  | "pawgan"
  | "renaissance"
  | "tiferet"
  | "treaties"
  | "unicornmancy"
  | "vitruvianFeline"
  | "voidOrder"
  | "willenfluff"
  | "yesod"
  | "zebraCovenant"
  | "zebraDiplomacy";

interface UpgradeMetadata {
  name: string;
  val?: number;
  on?: number;
  effects?: Record<string, number>;
  noStackable?: boolean;
  researched?: boolean;
  unlocked?: boolean;
  defaultUnlocked?: boolean;
  /** Prestige bookkeeping: paragon cost spent on researched perks (js/prestige.js). */
  paragon?: number;
  heat?: number;
  isAutomationEnabled?: boolean | null;
  tier?: number;
  /** Stackable-table buttons fetch these from the metadata, not options. */
  prices?: ResourcePrice[];
  description?: string;
  /** Perk/challenge chains: type-keyed name lists fed to GamePage.unlock. */
  unlocks?: Record<string, string[]>;
  upgrades?: Record<string, MetaSignal[]>;
  /** RU reprice and TU unlock rules recomputed from the live game state. */
  calculateEffects?(self: UpgradeMetadata, game: GamePage): void;
  /** Tier gates (mausoleum, darkParacosm) rechecked on transcend/load. */
  evaluateLocks?(game: GamePage): boolean;
  handler?(game: GamePage): void;
  [key: string]: unknown;
}

/** Workshop upgrade names, one per js/workshop.js upgrades row. */
type WorkshopUpgradeName =
  | "mineralHoes"
  | "ironHoes"
  | "mineralAxes"
  | "ironAxes"
  | "steelAxe"
  | "reinforcedSaw"
  | "steelSaw"
  | "titaniumSaw"
  | "alloySaw"
  | "titaniumAxe"
  | "alloyAxe"
  | "unobtainiumAxe"
  | "unobtainiumSaw"
  | "stoneBarns"
  | "reinforcedBarns"
  | "reinforcedWarehouses"
  | "titaniumBarns"
  | "alloyBarns"
  | "concreteBarns"
  | "titaniumWarehouses"
  | "alloyWarehouses"
  | "concreteWarehouses"
  | "storageBunkers"
  | "energyRifts"
  | "stasisChambers"
  | "voidEnergy"
  | "darkEnergy"
  | "chronoforge"
  | "tachyonModerator"
  | "tachyonAccelerators"
  | "fluxCondensator"
  | "lhc"
  | "photovoltaic"
  | "thinFilm"
  | "qdot"
  | "solarSatellites"
  | "cargoShips"
  | "barges"
  | "reactorVessel"
  | "ironwood"
  | "concreteHuts"
  | "unobtainiumHuts"
  | "eludiumHuts"
  | "silos"
  | "refrigeration"
  | "compositeBow"
  | "crossbow"
  | "railgun"
  | "bolas"
  | "huntingArmor"
  | "steelArmor"
  | "alloyArmor"
  | "nanosuits"
  | "caravanserai"
  | "freightfulExchange"
  | "transportSuperposition"
  | "advancedRefinement"
  | "prospecting"
  | "goldOre"
  | "geodesy"
  | "register"
  | "strenghtenBuild"
  | "miningDrill"
  | "unobtainiumDrill"
  | "coalFurnace"
  | "deepMining"
  | "pyrolysis"
  | "electrolyticSmelting"
  | "oxidation"
  | "steelPlants"
  | "automatedPlants"
  | "nuclearPlants"
  | "rotaryKiln"
  | "fluidizedReactors"
  | "nuclearSmelters"
  | "orbitalGeodesy"
  | "printingPress"
  | "offsetPress"
  | "photolithography"
  | "uplink"
  | "starlink"
  | "cryocomputing"
  | "machineLearning"
  | "factoryAutomation"
  | "advancedAutomation"
  | "pneumaticPress"
  | "combustionEngine"
  | "fuelInjectors"
  | "factoryLogistics"
  | "carbonSequestration"
  | "factoryOptimization"
  | "factoryRobotics"
  | "spaceEngineers"
  | "aiEngineers"
  | "chronoEngineers"
  | "spaceManufacturing"
  | "celestialMechanics"
  | "astrolabe"
  | "titaniumMirrors"
  | "unobtainiumReflectors"
  | "eludiumReflectors"
  | "hydroPlantTurbines"
  | "amBases"
  | "aiBases"
  | "amFission"
  | "amReactors"
  | "amReactorsMK2"
  | "voidReactors"
  | "relicStation"
  | "amDrive"
  | "pumpjack"
  | "petri"
  | "biofuel"
  | "unicornSelection"
  | "alicornStable"
  | "gmo"
  | "cadSystems"
  | "seti"
  | "logistics"
  | "augumentation"
  | "internet"
  | "neuralNetworks"
  | "assistance"
  | "enrichedUranium"
  | "coldFusion"
  | "thoriumReactors"
  | "enrichedThorium"
  | "hubbleTelescope"
  | "satnav"
  | "satelliteRadio"
  | "astrophysicists"
  | "mWReactor"
  | "eludiumCracker"
  | "thoriumEngine"
  | "spiceNavigation"
  | "longRangeSpaceships"
  | "oilRefinery"
  | "oilDistillation"
  | "factoryProcessing"
  | "voidAspiration"
  | "distorsion"
  | "turnSmoothly"
  | "invisibleBlackHand";

/** Zebra outpost upgrade names, one per js/workshop.js zebraUpgrades row. */
type ZebraUpgradeName =
  | "darkRevolution"
  | "darkBrew"
  | "zebraTrappers"
  | "reforgedOutposts"
  | "whispers"
  | "minerologyDepartment"
  | "bloodstoneInstitute"
  | "rangefinders";

interface WorkshopUpgradeMetadata extends UpgradeMetadata {
  name: WorkshopUpgradeName;
  label: string;
}

/** Religion upgrade names, one per js/religion.js religionUpgrades row. */
type ReligionUpgradeName =
  | "solarchant"
  | "scholasticism"
  | "goldenSpire"
  | "sunAltar"
  | "stainedGlass"
  | "solarRevolution"
  | "basilica"
  | "templars"
  | "apocripha"
  | "transcendence"
  | "frescoes";

interface ReligionUpgradeMetadata extends UpgradeMetadata {
  name: ReligionUpgradeName;
  label: string;
  faith: number;
}

type TranscendenceUpgradeName =
  | "blackObelisk"
  | "blackNexus"
  | "blackCore"
  | "singularity"
  | "blackLibrary"
  | "blackRadiance"
  | "blazar"
  | "darkNova"
  | "mausoleum"
  | "holyGenocide"
  | "darkParacosm";

interface TranscendenceUpgradeMetadata extends UpgradeMetadata {
  name: TranscendenceUpgradeName;
  label: string;
  tier: number;
  priceRules?: boolean;
  togglable?: boolean;
}

type SpaceUpgradeName =
  | "orbitalLaunch"
  | "moonMission"
  | "heliosMission"
  | "kairoMission"
  | "centaurusSystemMission"
  | "charonMission"
  | "duneMission"
  | "furthestRingMission"
  | "piscineMission"
  | "rorschachMission"
  | "terminusMission"
  | "umbraMission"
  | "yarnMission";

interface SpaceUpgradeMetadata extends UpgradeMetadata {
  name: SpaceUpgradeName;
  label: string;
  prices: ResourcePrice[];
}

type ChronoforgeUpgradeName =
  | "temporalBattery"
  | "blastFurnace"
  | "timeBoiler"
  | "controlledDelay"
  | "temporalAccelerator"
  | "temporalImpedance"
  | "ressourceRetrieval"
  | "temporalPress";

interface ChronoforgeUpgradeMetadata extends UpgradeMetadata {
  name: ChronoforgeUpgradeName;
  label: string;
  limitBuild?: number;
  delayTicks?: number;
  tooltipNameMobile?: boolean;
  action?(self: ChronoforgeUpgradeMetadata, game: GamePage): void;
  updateEffects?(self: ChronoforgeUpgradeMetadata, game: GamePage): void;
}

type VoidSpaceUpgradeName =
  | "cryochambers"
  | "usedCryochambers"
  | "voidHoover"
  | "voidRift"
  | "chronocontrol"
  | "voidResonator";

interface VoidSpaceUpgradeMetadata extends UpgradeMetadata {
  name: VoidSpaceUpgradeName;
  label: string;
  fixPrices?: ResourcePrice[];
  limitBuild?: number;
  calculateEffects?(self: VoidSpaceUpgradeMetadata, game: GamePage): void;
}

interface ZebraUpgradeMetadata extends UpgradeMetadata {
  name: ZebraUpgradeName;
  label: string;
}

/** Ziggurat upgrade names, one per js/religion.js zigguratUpgrades row. */
type ZigguratUpgradeName =
  | "unicornTomb"
  | "ivoryTower"
  | "ivoryCitadel"
  | "skyPalace"
  | "unicornUtopia"
  | "sunspire"
  | "marker"
  | "unicornGraveyard"
  | "unicornNecropolis"
  | "blackPyramid";

interface ZigguratUpgradeMetadata extends UpgradeMetadata {
  name: ZigguratUpgradeName;
  label: string;
  prices: ResourcePrice[];
  priceRatio: number;
  effectsPreDeficit?: Record<string, number>;
  cashPreDeficitEffects?(game: GamePage): void;
  getEffectiveValue?(game: GamePage): number;
  updateEffects?(self: ZigguratUpgradeMetadata, game: GamePage): void;
  simpleEffectNames?: string[];
  prefixEffectNames?: string[];
  jammed?: boolean;
}

/**
 * filterMetadata's output shape: the requested keys copied off a metadata
 * row, so val/on/isAutomationEnabled are the common ones.
 */
interface FilteredMetadata {
  val?: number;
  on?: number;
  isAutomationEnabled?: boolean | null;
  [key: string]: unknown;
}

/**
 * Corruption modifier list for the necrocorn breakdown; an ARRAY that also
 * carries summary fields (finalCorruptionPerTick etc.); null when uncached.
 */
type CorruptionCache = CorruptionModifier[] & {
  finalCorruptionPerTick?: number;
};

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
  unlocked?: boolean;
  defaultUnlocked?: boolean;
  calculate?: (game: GamePage) => number | string;
}

interface StatGroup {
  title: string;
  group: Stat[];
}

interface StatsManager extends TabManager {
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
  unlocked?: boolean;
  condition?: (this: AchievementsManager) => boolean;
  unethical?: boolean;
  hidden?: boolean;
  starCondition?: (this: AchievementsManager) => boolean;
  starUnlocked?: boolean;
  starDescription?: string;
}

interface Badge {
  name: string;
  title: string;
  description: string;
  unlocked?: boolean;
  condition?: (this: AchievementsManager) => boolean;
  difficulty?: string;
  fullyHidden?: boolean;
}

interface AchievementsManager extends TabManager {
  achievements: Achievement[];
  badges: Badge[];
  hasUnlocked(): boolean;
  get(name: string): Achievement | undefined;
  getBadge(name: string): Badge | undefined;
  unlockBadge(name: string): void;
  unlockAchievement(name: string): void;
  unlockStarAchievement(name: string): void;
  update(): void;
}

/**
 * One boolean game option's metadata, as registered in SettingsManager#settingsArr.
 * The values themselves live in GamePage#opts, keyed by name.
 */
interface SettingOption {
  name: string;
  /** Value used until the player picks one; registerSettings rejects anything else. */
  defaultValue: boolean;
  /** Web label; an option without one is hidden from the web UI, so it stays mobile-only. */
  label?: string;
  /** "(?)" hover tooltip HTML next to the web label. */
  tooltip?: string;
  mobileTitle?: string;
  mobileDesc?: string;
  /** Rendered under "More..." in the options menu. */
  isExtra?: boolean;
  /** Re-renders the options UI when this one is toggled. */
  triggerUpdateUI?: boolean;
  /** Hidden unless dev mode is on. */
  devModeOnly?: boolean;
  showOnlyIfKSDetected?: boolean;
  /** Side effect on a genuine change; registration and reset skip it. */
  onChange?(game: GamePage, oldValue: boolean, newValue: boolean): void;
}

/** Owns the boolean game options; reads and writes GamePage#opts by setting name. */
interface SettingsManager extends TabManager {
  settingsArr: SettingOption[];
  /** Array-style iteration over every registered option, with an optional thisArg. */
  forEach<A>(
    callbackFn: (this: A, setting: SettingOption) => void,
    thisArg: A,
  ): void;
  forEach(callbackFn: (setting: SettingOption) => void): void;
  get(setting: SettingOption | string): boolean;
  set(setting: SettingOption | string, newValue: boolean): void;
  getSetting(name: string): SettingOption | undefined;
}

interface GameOptions {
  highlightUnavailable?: boolean;
  usePercentageConsumptionValues?: boolean;
  showNonApplicableButtons?: boolean;
  usePerSecondValues?: boolean;
  usePercentageResourceValues?: boolean;
  /** Hides the pollution toolbar icon (setting: "This one is a lie"). */
  disablePollution?: boolean;
  batchSize?: number;
  noConfirm?: boolean;
  disableTelemetry?: boolean;
  notation?: string;
  compressSaveFile?: boolean;
  [key: string]: unknown;
}

interface WorkshopManager extends TabManager {
  crafts: CraftRecipe[];
  upgrades: WorkshopUpgradeMetadata[];
  zebraUpgrades: ZebraUpgradeMetadata[];
  /** Engineers assigned to this craft. */
  getEffectEngineer(
    resName: ResourceName | PseudoResourceName,
    afterCraft?: boolean,
  ): number;
  getCraftPrice(recipe: CraftRecipe): ResourcePrice[];
  getCraftAllCount(craftName: CraftName): number;
  getCraft(craftName: CraftName): CraftRecipe;
  getCraft(craftName: string): CraftRecipe | undefined;
  /** Workshop upgrade metadata lookup. */
  get(id: WorkshopUpgradeName): WorkshopUpgradeMetadata;
  get(id: string): WorkshopUpgradeMetadata | undefined;
  getZebraUpgrade(name: ZebraUpgradeName): ZebraUpgradeMetadata;
  getZebraUpgrade(name: string): ZebraUpgradeMetadata | undefined;
  getConsumptionEngineers(craft?: CraftRecipe): Record<string, number>;
  hideResearched?: boolean;
  craft(
    resName: CraftName,
    amount: number,
    suppressUndo?: boolean,
    forceAll?: boolean,
    bypassResourceCheck?: boolean,
  ): boolean;
  craftAll(craftName: CraftName): void;
  update(): void;
}

interface DiplomacyManager extends TabManager {
  races: Race[];
  baseManpowerCost: number;
  onNewDay(): void;
  tradeAll(race: Race): void;
  hasUnlockedRaces(): boolean;
  unlockElders(): void;
  update(): void;
  /** Stores the per-tick ambassador effects computed by VillageManager#actionAmbassadors. */
  setAmbassadorEffects(effects: Record<string, number>): void;
  getAmbassadorEffect(effectName: string): number;
  /** The seeded races are always present; an unknown id is a bug (it logs and returns undefined). */
  get(name: DiplomacyRaceId): Race;
  get(name: string): Race | undefined;
  getCheapestEmbassy(): DiplomacyRaceId | null;
  getMarkerCap(): number;
  onLeavingIW(): void;
  getResourceTradeChance(sellOptions: SellOptions, race: Race): number;
  getSpiceTradeChance(race: Race): number;
  /** Tradepost/merchant-leader trade ratio (without the +1 base). */
  getTradeRatio(): number;
  getDisplayTradeValue(value: number): string;
  getTradeVolume(): number;
  getManpowerCost(): number;
  getGoldCost(): number;
  /** Largest caravan count the stock affords; undefined when it cannot trade. */
  getMaxTradeAmt(race: Race): number | undefined;
  hasMultipleResources(race: Race, amt: number): boolean;
  isValidTrade(sell: SellOptions, race: Race): boolean;
  getFinalStanding(race: Race): number;
  calculateTradeBonusFromPolicies(raceName: string, game: GamePage): number;
  calculateTradeBonusFromChallenges(game: GamePage): number;
  trade(race: Race): void;
  tradeMultiple(race: Race, amt: number): void;
  feedElders(amtRequested: number): void;
  buyBcoin(): void;
  sellBcoin(isHodl?: boolean): void;
  /** Unlocks one race (deterministic gates first, then random); null on failure. */
  unlockRandomRace(): Race | null;
  /** Recalculates upgrades and policies gated on the number of embassies. */
  triggerOnEmbassyCountChanged(): void;
}

/**
 * The undo payloads js/diplomacy.js records: the embassy build it forwards to
 * the embassy controller, and the trade it took resources and money for.
 * Both resource maps are keyed by real resource names.
 */
type DiplomacyUndoData =
  | { action: "buildEmbassy"; race: Race; val: number }
  | {
      action: "trade";
      val: number;
      resSpent: ResourceAmounts;
      resGained: ResourceAmounts;
    };

interface VillageManager extends TabManager {
  jobNames: string[];
  /** Population trait table feeding the census trait filter. */
  traits: Trait[];
  getCombatExpProgress(combatExp: number): { current: number; total: number };
  getCombatLevel(combatExp: number): number;
  getKittens(): number;
  /** Kittens that can work (housing minus overpopulation). */
  getDiligentKittens(): number;
  updateResourceProduction(): void;
  resetState(): void;
  updateHappines(): void;
  update(): void;
  getResProduction(): Record<string, number>;
  getResConsumption(): Record<string, number>;
  /** KittenSim instance (js/village.js); owns the kitten array. */
  sim: KittenSim;
  maxKittens: number;
  calculateKittensPerTick(): number;
  getFreeKittens(): number;
  getFreeEngineers(): number;
  getWorkerKittens(jobName: string): number;
  /** Max kittens employable in the job (factory caps, etc). */
  getJobLimit(jobName: string): number;
  /** False while `amt` kittens exceed the free pool. */
  hasFreeKittens(amt?: number): boolean;
  assignJob(
    job: Job | { name: string },
    amt?: number,
    optimize?: boolean,
  ): void;
  unassignJob(kitten: GamePop): void;
  clearJobs(hard: boolean): void;
  /** Leader-driven job redistribution (Manage Jobs button). */
  optimizeJobs(): void;
  promoteKittens(): void;
  promoteKittensRepeatedly(): void;
  /** Leader trait/rank gates for the Manage/promote buttons. */
  canHaveLeaderOrPromote(): boolean;
  getRankExp(rank: number): number;
  getLeaderBonus(rank: number): number;
  /** [floor, ceiling] exp bracket around a skill's current exp. */
  getSkillExpRange(exp: number): [number, number];
  getValueModifierPerSkill(
    exp: number,
    masterSkillMultiplier: number,
    skillMultiplier: number,
  ): number;
  /** Leader bonus for `trait` (a Trait name); computed from the live leader, ignoring defaultObject. */
  getEffectLeader(trait: string, defaultObject?: number): number;
  getEffectLeader<T>(trait: string, defaultObject: T): T;
  huntAll(event?: Event): void;
  huntFifth(): void;
  huntHalf(): void;
  getMaxHuntAmt(): number;
  gainHuntRes(squads: number): void;
  sendHunters(): void;
  holdFestival(amt: number): void;
  makeLeader(kitten: GamePop | null): void;
  getHappinessFromKarma(): number;
  getUnhappiness(): number;
  getEnvironmentEffect(): number;
  getOverpopulation(): number;
  happiness: number;
  map: VillageMap;
  /** Metadata lookup; undefined when the id is unknown (getMeta falls through). */
  getBiome(biomeId: BiomeName): Biome;
  getBiome(biomeId: string): Biome | undefined;
  /** Null when the village has no leader (village.js keeps leader: null). */
  leader: GamePop | null;
  /** Metadata lookup; undefined when the job name is unknown. */
  getJob(jobName: JobName): Job;
  getJob(jobName: string): Job | undefined;
  loadoutController: LoadoutController;
  jobs: Job[];
}

/** The village loadout list holder (js/village.js LoadoutController). */
interface LoadoutController {
  loadouts: Loadout[];
  /** Preset rows toggled into loadouts; partial Loadout data blobs. */
  defaultLoadouts: Partial<Loadout>[];
  toggleDefaultLoadouts(): void;
}

/**
 * The kitten simulation on VillageManager (js/village.js KittenSim). The
 * index signature is deliberate: kitten logic reads many ad-hoc fields.
 */
interface KittenSim {
  kittens: GamePop[];
  maxKittens: number;
  nextKittenProgress: number;
  sortKittensByExp(): void;
  sortKittensByFavorite(): void;
  sortKittensByColor(): void;
  sortKittensByVariety(): void;
  /** Promotes the kitten one rank (or to `rank`), spending gold. */
  promote(kitten: GamePop, rank?: number): void;
  /** True when the kitten has the exp and the village has the gold. */
  canPromote(kitten: GamePop): boolean;
  /** Skills as [{name, val}] sorted by exp, descending. */
  getSkillsSorted(
    skills: Record<string, number>,
  ): { name: string; val: number }[];
  getSkillsSortedWithJob(
    skills: Record<string, number>,
    job: string,
  ): { name: string; val: number }[];
  removeJob(jobName: string, amt: number): void;
  assignCraftJob(craft: CraftRecipe): boolean;
  unassignCraftJob(craft: CraftRecipe): void;
  [key: string]: unknown;
}

interface Cycle {
  name: string;
  title: string;
  uglyph: string;
  effects: Record<string, number>;
  festivalEffects: Record<string, number>;
}

interface CalendarManager {
  festivalDays: number;
  yearsPerCycle: number;
  cyclesPerEra: number;
  daysPerSeason: number;
  ticksPerDay: number;
  season: number;
  cycle: number;
  cycleYear: number;
  /** Years since the dark-future beginning; negative before it starts. */
  darkFutureYears(withImpedance?: boolean): number;
  cycles: Cycle[];
  weather: "warm" | "cold" | null;
  observeRemainingTime: number;
  getCurSeason(): Season;
  getCurSeasonTitle(): string;
  getCurSeasonTitleShorten(): string;
  trueYear(): number;
  observeHandler(): void;
  getWeatherMod(res: GameResource | PseudoResource): number;
  cycleEffectsBasics(effects: object, buildingName: string): void;
  cycleEffectsFestival(effects: object): void;
  getCryptoPrice(isHodl?: boolean): number;
  correctCryptoPrice(): void;
  resetState(): void;
  update(): void;
  tick(): void;
  /** Plain class, not a TabManager subclass: owns its own blob accessors. */
  save(saveData: SaveData): void;
  load(saveData: SaveData): void;
  cryptoPrice: number;
  seasonsPerYear: number;
  day: number;
  year: number;
}

interface ResetBonusBreakdown {
  happiness: number;
  storage: number;
  production: number;
}

interface PrestigeManager extends TabManager {
  perks: UpgradeMetadata[];
  getPerk(perkId: PerkName): UpgradeMetadata;
  getPerk(perkId: string): UpgradeMetadata | undefined;
  /** Metaphysics panel filter flag (panel checkbox state). */
  hideResearched?: boolean;
  getParagonProductionRatio(): number;
  /** Burned-paragon ratio, uncapped (js/prestige.js getBurnedParagonRatio). */
  getBurnedParagonRatio(): number;
  getResetBonusBreakdown(
    paragonPoints: number,
    karmaPoints: number,
  ): ResetBonusBreakdown;
}

/**
 * What a tooltip provider hands to the shared #tooltip. DesktopUI renders
 * either form without inspecting the content; legacy producers keep
 * returning HTML strings, React producers may return an element.
 */
type TooltipPayload = string | React.ReactNode;

/**
 * One entry in the right-side message log. Built by com.nuclearunicorn.game.log.Console#msg
 * (src/console.ts) and handed to UIManager.notifyLogEvent; year/season stay null until the
 * calendar tech is researched.
 */
interface ConsoleMessage {
  text: string;
  type?: string;
  tag?: string;
  noBullet?: boolean;
  id: string;
  hasCalendarTech: boolean;
  year: string | null;
  seasonTitle: string | null;
  seasonTitleShorten: string | null;
}

interface UIManager {
  /** The id of the currently displayed tab. */
  activeTabId: string;
  /** Fast-path tab activation used by the tab bar links. */
  switchTab(tab: TabView): void;
  /** Per-tick refresh hook for the shared #tooltip, set by attachTooltip. */
  tooltipUpdateFunc: (() => void) | null;
  /** The node the shared #tooltip is currently attached to. */
  tooltipOwnerDomNode: HTMLElement | null;
  attachTooltip(
    container: HTMLElement,
    topPosition: number,
    leftPosition: number,
    contentProvider: () => TooltipPayload,
  ): void;
  hideTooltip(): void;
  render(): void;

  observeCallback(handler: () => unknown): void;
  observeClear(): void;

  isEffectMultiplierEnabled(): boolean;
  checkForUpdates(): void;
  defaultSchemes: string[];
  resetConsole(): void;
  updateOptions(): void;
  renderFilters(): void;
  /** Re-renders the right-side log from console.messages. */
  renderConsoleLog(): void;
  notifyLogEvent(logmsg: ConsoleMessage): void;
  /** UI state persists straight to localStorage; the save blob is not involved. */
  save(): void;
  load(): void;
  saveExport(encodedData: string, rawData?: SaveData): void;
  update(): void;
  displayAutosave(): void;
  formatStackRow(label: string, value: string): string;
  unlockScheme(name: string): void;
  onLoad(): void;
  /** window.prompt-based text input; callbackOk receives the entered value. */
  prompt(
    title: string,
    defaultValue: string,
    callbackOk: (value: string) => void,
  ): void;
  confirm(
    title: string,
    message: string,
    callbackOk: () => void,
    callbackCancel?: () => void,
  ): void;
  zoomUp(): void;
  zoomDown(): void;
}

interface ResourceManager extends TabManager {
  energyProd: number;
  energyCons: number;
  energyWinterProd: number;
  getEnergyDelta(): number;
  showHiddenResources: boolean;
  resources: GameResource[];
  getPseudoResources(): PseudoResource[];
  get(name: ResourceName): GameResource;
  get(name: string): GameResource | undefined;
  /** True when the stock covers `amount` batches of every price. */
  hasRes(prices: ResourcePrice[], amount?: number): boolean;
  isNormalCraftableResource(resource: GameResource | PseudoResource): boolean;
  setResourceIsHidden(
    resName: ResourceName | PseudoResourceName,
    hide: boolean,
  ): void;
  isStorageLimited(prices: ResourcePrice[]): boolean;
  payPrices(prices: ResourcePrice[]): void;
  addRes(
    res: GameResource,
    amount: number,
    allowDuringParadoxes: boolean,
    preventLimitCheck?: boolean,
  ): number;
  addResPerTick(
    resName: ResourceName,
    amount: number,
    deprecated?: boolean,
  ): number;
  addResEvent(resName: ResourceName, amount: number): number;
  addResMaxRatios(res: GameResource, effectValue: number): number;
  /** Scales *Max effects by barn/warehouse ratios; returns a new record. */
  addBarnWarehouseRatio(
    effects: Record<string, number>,
  ): Record<string, number>;
  /** Stores the VillageManager back-reference (js/resources.js only keeps it). */
  setVillage(villageManager: VillageManager): void;
  resetState(): void;
  update(): void;
  updateMaxValueAll(): void;
  resConsHackForResTable(): void;
  getEnergyProductionRatio(): number;
  getVoidQuantity(): number;
  getVoidQuantityStatistically(): number;
  getEnergyConsumptionRatio(): number;
  createResource(name: string): GameResource;
}

interface BuildingsManager extends TabManager {
  buildingsData: Building[];
  /** Raw group table (name/title/buildings); getBuildingGroups filters it. */
  buildingGroups: BuildingGroup[];
  cathPollution: number;
  pollutionEffects: Record<string, number>;
  effectsBase: Record<string, number>;
  getPollutionLevelBase(): number;
  getEquilibriumPollution(): number;
  getPollutionLevel(basePolution?: number): number;
  cathPollutionPerTick: number;
  get(name: StagedBuildingName): StagedBuilding;
  get(name: BuildingName): Building;
  get(name: string): Building | undefined;
  getBuildingExt(name: StagedBuildingName): BuildingExt & {
    meta: StagedBuilding;
  };
  getBuildingExt(name: BuildingName): BuildingExt;
  getBuildingExt(name: string): BuildingExt | undefined;
  getPrices(bldName: string, additionalBought?: number): ResourcePrice[];
  getPricesWithAccessor(
    bld: BuildingExt,
    additionalBought?: number,
  ): ResourcePrice[];
  update(): void;
  cacheCathPollutionPerTick(): void;
  /** Grouped view of buildingsData, runtime-modified. */
  getBuildingGroups(includeNonGroupFilters: boolean): BuildingGroup[];
  /** Flattens groups to unique building names, sorted by buildingsOrder. */
  unrollBuildingGroups(groups: BuildingGroup[]): string[];
  /** Degrades catnip into wood. */
  refineCatnip(): void;
  gatherCatnip(): void;
  getDetailedPollutionInfo(): string;
}

/** One entry of the getBuildingGroups result. */
interface BuildingGroup {
  name: string;
  title: string;
  buildings: string[];
}

/**
 * The core.js Tab view chain: com.nuclearunicorn.game.ui.tab. The `this` type
 * for any tab view class (js/<x>.js
 * classes ending in ...Modern / tab); checked files annotate callbacks with
 * `@this {XxxTab}` where the checker cannot infer it (jsconfig runs without
 * noImplicitThis).
 */
interface TabView {
  game: GamePage;
  tabId: string | null;
  tabName: string | null;
  domNode: HTMLElement | null;
  visible: boolean;
  render(tabContainer: HTMLElement): void;
  update(): void;
  updateTab(): void;
}

interface SpaceManager extends TabManager {
  hideResearched?: boolean;
  programs: SpaceUpgradeMetadata[];
  /** Flat name list across all planets, rebuilt on update. */
  spaceBuildingsMap: SpaceBuildingName[];
  planets: Planet[];
  getBuilding(name: SpaceBuildingName): SpaceBuilding;
  getBuilding(name: string): SpaceBuilding | undefined;
  getPlanet(name: PlanetName): Planet;
  getPlanet(name: string): Planet | undefined;
  getProgram(name: SpaceUpgradeName): SpaceUpgradeMetadata;
  getProgram(name: string): SpaceUpgradeMetadata | undefined;
  update(): void;
}

/** A named option row in a queue dropdown (also the queue-source shape). */
interface QueueOptions {
  name: string;
  label: string;
}

type QueueItemType =
  | "buildings"
  | "tech"
  | "upgrades"
  | "policies"
  | "embassies"
  | "religion"
  | "zebraUpgrades"
  | "spaceMission"
  | "spaceBuilding"
  | "zigguratUpgrades"
  | "transcendenceUpgrades"
  | "chronoforge"
  | "voidSpace";

interface QueueItem {
  name: string;
  type: QueueItemType;
  label: string;
  value: number;
}

interface QueueItemModel {
  prices: ResourcePrice[];
}

/** The controller+model pair a queue item resolves to. */
interface QueueElementControllerAndModel<
  O extends ButtonOptions = ButtonOptions,
> {
  controller: ButtonController;
  model: ButtonTooltipModel<O>;
}

interface QueueManager {
  queueLabels: Record<QueueItemType, string>;
  queueItems: QueueItem[];
  queueSourcesArr: QueueOptions[];
  cap: number;
  alphabeticalSort: boolean | undefined;

  remove(index: number, amount: number): boolean;
  pushBack(index: number): void;
  pushFront(index: number): void;
  getQueueElementControllerAndModel(
    item: QueueItem & { type: "embassies" },
  ): QueueElementControllerAndModel<EmbassyTooltipOptions> | null;
  getQueueElementControllerAndModel(
    item: QueueItem,
  ): QueueElementControllerAndModel | null;
  getQueueElementModel(item: QueueItem): QueueItemModel;
  getQueueOptions(typeIdState: string): QueueOptions[];
  queueLength(): number;
  getFirstItemEtaDay(): [number, boolean];
  /** Drops a queued build of `building` after its stage changes (js/buildings.js). */
  onDeltagrade(building: BuildingName): void;
  setAlphabeticalSort(value: boolean): void;
  addToQueue(
    name: string,
    typeIdState: string,
    label: string,
    e: React.MouseEvent<Element, MouseEvent>,
  ): void;
}

interface TimeManager extends TabManager {
  queue: QueueManager;
  isAccelerated: boolean;
  heat: number;
  flux: number;
  /** Which shatter path to simulate (0 = direct, 1 = group cycles). */
  testShatter: number;
  updateQueue(): void;
  update(): void;
  shatter(amt: number): void;
  shatterInGroupCycles(amt: number): void;
  gainTemporalFlux(timestamp: number): void;
  /** Void-space upgrade lookup; undefined when the id is unknown. */
  getVSU(id: VoidSpaceUpgradeName): VoidSpaceUpgradeMetadata;
  getVSU(id: string): VoidSpaceUpgradeMetadata | undefined;
  /** Chronoforge upgrade lookup; undefined when the id is unknown. */
  getCFU(id: ChronoforgeUpgradeName): ChronoforgeUpgradeMetadata;
  getCFU(id: string): ChronoforgeUpgradeMetadata | undefined;
  chronoforgeUpgrades: ChronoforgeUpgradeMetadata[];
  voidspaceUpgrades: VoidSpaceUpgradeMetadata[];
}

interface VillageTab {
  getVillageTitle(): string;
  visible: boolean;
  evaluateLocks(): boolean;
  updateTab(): void;
  requestCensusRefresh(): void;
  /** Skill tier label for a skill exp value (dabbling/novice/master...). */
  skillToText(exp: number): string;
}

/** One line of a resource breakdown tooltip (game.js). */
interface ResStackEntry {
  name: string;
  type: string;
  value: number;
  /** Keeps a zero/empty line visible in the breakdown. */
  forceDisplay?: boolean;
}

/**
 * A resource breakdown, as consumed by game.js's processResourcePerTickStack.
 * Entries nest: an element that is itself an array is rendered as an
 * indented sub-stack.
 */
type ResStack = (ResStackEntry | ResStack)[];

/**
 * Display metadata for one effect. Every field is optional - a bare
 * `{title: ...}` is a valid meta, and getEffectMeta falls back to exactly that.
 * `type` is the full set emitted by effectMeta() and the statics table;
 * `calculation` marks effects that bypass proportional (LDR) scaling.
 */
interface EffectMeta {
  title?: string;
  resName?: ResourceName;
  type?:
    | "ratio"
    | "fixed"
    | "perTick"
    | "perDay"
    | "perYear"
    | "hidden"
    | "energy"
    | "integerRatio";
  calculation?: "nonProportional";
}

/**
 * A parsed save blob. Every manager owns a top level key and is free to put
 * whatever it likes under it; the values are the save file's own JSON, so
 * they index as any. `saveVersion` is the only field game.js itself reads.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SaveData = { saveVersion?: number } & Record<string, any>;

/** One undoable game action, as recorded by UndoChange#addEvent. */
interface UndoEvent {
  managerId: string;
  data: unknown;
  description: string;
}

interface UndoChange {
  events: UndoEvent[];
  addEvent(managerId: string, data: unknown, description: string): void;
}

/**
 * A recurring callback registered with Timer#addEvent. `phase` counts down
 * once per tick; the handler fires and the phase resets when it reaches zero.
 */
interface TimerEvent {
  handler: () => void;
  frequency: number;
  phase: number;
}

/** Per-frame render timing counters, also declared by game.js's load path. */
interface FpsDetails {
  ms: number;
  avg: number;
  avg0: number;
  avg1: number;
  avg2: number;
  avg3: number;
  avg4: number;
}

interface ResetPrestige {
  karmaKittens: number;
  paragonPoints: number;
}

interface GamePage {
  devMode: boolean;
  /** Set when a run began with no chronospheres; gates two achievements. */
  startedWithoutChronospheres: boolean;
  /** Append a message to the game log. */
  msg(message: string, type?: string, tag?: string, noBullet?: boolean): void;
  server: Server;
  telemetry: Telemetry;
  lastBackup: number;
  villageTab: VillageTab;
  workshopTab: TabView;
  isLocalhost: boolean;
  /** Touch/mobile layout flag (game.js user-agent check). */
  isMobile(): boolean;
  /** Per-frame render timing. */
  fps: FpsDetails;
  /** Names of the prices of the currently selected building. */
  getRequiredResources(selectedBuilding: Building | null): string[];
  selectedBuilding: Building | null;
  /** Cached global effect value, 0 when absent. */
  getEffect(effectName: string): number;
  /** Applies diminishing returns, approaching ±limit asymptotically. */
  getLimitedDR(effect: number, limit: number): number;
  getEffectMeta(effectName: string): EffectMeta;
  getEffectDisplayParams(
    effectName: string,
    effectValue: number | undefined,
    showIfZero: boolean,
  ): EffectDisplayParams | null;

  reset(): void;
  getResetPrestige(): ResetPrestige;
  /** Tracks the hovered price-having object for left-panel highlighting. */
  setSelectedObject(object: unknown, domNode?: HTMLElement): void;
  clearSelectedObject(): void;
  karmaKittens: number;
  getUnlimitedDR(karmaKittens: number, stripe: number): number;
  _getBonusZebras(): number;

  /** True while a read-only save preview is on screen. */
  isReadOnly(): boolean;
  getFeatureFlag(flagId: string): boolean;
  science: ScienceManager;
  challenges: ChallengesManager;
  prestige: PrestigeManager;
  /** Per-tick cache of every effect contributed by every tab manager. */
  globalEffectsCached: Record<string, number>;
  updateCaches(): void;
  /** True while the iron-will challenge is running (no kittens, no housing). */
  ironWill: boolean;
  cheatMode: boolean;
  createRandomVarietyAndColor(
    chanceColor?: number | null,
    chanceVariety?: number | null,
  ): [number, number];
  /** Random gibberish name; `lenConst` fixes the length, `charPool` the alphabet. */
  createRandomName(lenConst?: number, charPool?: string): string;
  gatherClicks: number;
  gatherTimeoutHandler: ReturnType<typeof setTimeout> | undefined;
  /** Whether the science tab's pollution readout is shown. */
  detailedPollutionInfo?: boolean;
  discardParagon(): void;
  /** Seeded PRNG (0..maxExclusive). */
  rand(maxExclusive: number): number;
  upgrade(list: Record<string, MetaSignal[]> | undefined): void;
  /** Unlocks buildings/techs/etc by type-keyed name lists; mutates metadata. */
  unlock(list: Record<string, MetaSignal[]>): void;
  religion: ReligionManager;
  winterCatnipPerTick: number;
  /** Send all kittens without a job hunting; consumes catpower. */
  huntAll(event: Event): void;
  /** Move praised faith into the worship pool. */
  praise(event: Event): void;
  getResCraftRatio(name: string): number;
  getCraftRatio(tag?: string): number;
  /** Craft `value` batches of the resource, paying prices. */
  craft(resName: CraftName, value: number): void;
  /** Craft as many batches as the stock affords. */
  craftAll(resName: CraftName): void;
  opts: GameOptions;
  settings: SettingsManager;
  registerUndoChange(): UndoChange;

  workshop: WorkshopManager;
  diplomacy: DiplomacyManager;
  village: VillageManager;
  calendar: CalendarManager;
  tabs: TabView[];
  ui: UIManager;
  resPool: ResourceManager;
  bld: BuildingsManager;
  space: SpaceManager;
  time: TimeManager;
  stats: StatsManager;
  achievements: AchievementsManager;

  /** Attach the shared per-tick resource tooltip to a rendered row cell. */
  attachResourceTooltip(
    container: HTMLElement,
    resRef: GameResource | PseudoResource,
  ): void;
  getResourcePerTick(
    resName: ResourceName | PseudoResourceName,
    withConversion: boolean,
  ): number;
  getTicksPerSecondUI(): number;
  ticksPerSecond: number;
  getResourcePerTickConvertion(
    resName: ResourceName | PseudoResourceName,
  ): number;
  getDisplayValueExt(
    value: number | string,
    prefix?: boolean | string | null,
    usePerTickHack?: boolean,
    precision?: number,
    postfix?: string,
  ): string;
  getResourcePerDay(resName: ResourceName | PseudoResourceName): number;
  getResourceOnYearProduction(
    resName: ResourceName | PseudoResourceName,
  ): number;
  toDisplayPercentage(
    percentage: number,
    precision?: number,
    precisionFixed?: boolean,
  ): string;
  toDisplaySeconds(seconds: number): string;
  toDisplayDays(daysRaw: number): string;
  /** True during the December gift season (game.js holiday check). */
  isEldermass(): boolean;
  /** Consumes the elderBox resource for wrapping paper. */
  redeemGift(): void;
  /** Full UI repaint (ui.render + resource/log updates). */
  render(): void;
}

/** The booted game (implicit global from index.html's initGame). */
declare const game: GamePage;
declare const gamePage: GamePage;
