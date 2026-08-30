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
}

interface GamePop {
  job: string?;
}

interface Building {
  on: number;
  val: number;
}

interface Season {
  modifiers: Record<string, number>;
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
  setLoadout(arg0: boolean): unknown;
}

interface Game {
  workshop: {
    getCraft(name: string): GameResource;
  };
  opts: {
    usePerSecondValues: boolean;
    usePercentageResourceValues: boolean;
  };
  diplomacy: {
    races: Race[];
    tradeAll(race: Race);
  };
  village: {
    leader: GamePop;
    getJob(jobName: string): GameJob?;
    loadoutController: {
      loadouts: Loadout[];
    };
  };
  calendar: {
    getCurSeason(): Season;
    getWeatherMod(res: GameResource): number;
    day: number;
  };
  ui: {
    zoomUp();
    zoomDown();
  };
  resPool: {
    isNormalCraftableResource(resource: GameResource): boolean;
    setResourceIsHidden(name: string, newValue: boolean);
    showHiddenResources: boolean;
  };
  bld: {
    get(name: string): Building;
  };
  space: {
    getBuilding(name: string): Building;
  };

  attachResourceTooltip(node: HTMLDivElement, res: GameResource);
  getResourcePerTick(name: string, withConversion: boolean): number;
  getTicksPerSecondUI(): number;
  getResourcePerTickConvertion(name: string): number;
  getDisplayValueExt(
    perTick: number,
    prefix?: boolean,
    perTickHack?: boolean,
    precision?: number,
    postfix?: boolean,
  ): string;
  getResourcePerDay(name: string): number;
  getResourceOnYearProduction(name: string): number;
}

/** The booted game (implicit global from index.html's initGame). */
declare const game: Game;
declare const gamePage: Game;
