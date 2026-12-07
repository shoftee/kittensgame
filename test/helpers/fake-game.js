// Shared jest.fn-based fake game for unit tests. Consolidates the common game
// surface tests need. Tests that need specialized behavior pass overrides,
// which shallow-replace any top-level field (sub-objects like resPool/village
// are replaced wholesale, not deep-merged).

import { FulfillmentManager } from "@/src/managers/fulfillment";

export function createFakeGame(overrides = {}) {
  const game = {
    msg: jest.fn(),
    toDisplayPercentage: jest.fn(() => "50"),
    resPool: {
      get: jest.fn((name) => ({
        value: 100,
        maxValue: 1000,
        unlocked: true,
        name: name,
        title: name,
      })),
      isStorageLimited: jest.fn(() => false),
      addResEvent: jest.fn(),
      payPrices: jest.fn(),
      resources: [],
    },
    opts: { batchSize: 10, noConfirm: true, highlightUnavailable: false },
    devMode: false,
    science: {
      get: jest.fn((name) => ({ name, researched: true })),
      getPolicy: jest.fn(() => ({ researched: false, effects: {} })),
    },
    workshop: {
      get: jest.fn(),
      getCraft: jest.fn(),
      getCraftPrice: jest.fn(),
      getConsumptionEngineers: jest.fn(() => ({})),
      getEffectEngineer: jest.fn(() => 0),
    },
    religion: {
      getHasUnlockedUnicornSacrifice: jest.fn(),
      getPact: jest.fn(() => ({ val: false })),
    },
    bld: { get: jest.fn(), refineCatnip: jest.fn() },
    village: {
      getKittens: jest.fn(),
      getEffectLeader: jest.fn((trait, defaultObject) => defaultObject),
      map: { hqLevel: 0 },
      huntFifth: jest.fn(),
      huntHalf: jest.fn(),
      huntAll: jest.fn(),
      getMaxHuntAmt: jest.fn(() => 100),
      gainHuntRes: jest.fn(),
      holdFestival: jest.fn(),
    },
    calendar: { cycleEffectsBasics: jest.fn(), festivalDays: 0, season: 0 },
    diplomacy: {
      get: jest.fn((name) => ({
        name: name,
        autoPinned: false,
        pinned: false,
      })),
      id: 1,
      triggerOnEmbassyCountChanged: jest.fn(),
      getResourceTradeChance: jest.fn(() => 0.5),
      getSpiceTradeChance: jest.fn(() => 0.5),
      getAmbassadorEffect: jest.fn(() => 0),
    },
    prestige: {
      getPerk: jest.fn(() => ({ researched: false })),
      getBurnedParagonRatio: jest.fn(() => 0),
    },
    challenges: { isActive: jest.fn(() => false) },
    stats: { getStatCurrent: jest.fn(() => ({ val: 0 })) },
    server: {
      showMotd: false,
      motdTitle: "",
      motdContent: "",
      motdFreshMessage: false,
    },
    ui: {
      render: jest.fn(),
      isEffectMultiplierEnabled: jest.fn(() => false),
      confirm: jest.fn(),
      unlockScheme: jest.fn(),
      attachTooltip: jest.fn(),
      hideTooltip: jest.fn(),
    },
    time: { heat: 0 },
    getEffect: jest.fn(() => 0),
    getEffectMeta: jest.fn(() => ({ calculation: "linear" })),
    getEffectDisplayParams: jest.fn((name) => (name ? { name } : null)),
    getLimitedDR: jest.fn((effect) => effect),
    getDisplayValueExt: jest.fn((val) => String(val)),
    getResourcePerTick: jest.fn(),
    getTicksPerSecondUI: jest.fn(() => 1),
    toDisplaySeconds: jest.fn(),
    getResCraftRatio: jest.fn(),
    upgrade: jest.fn(),
    unlock: jest.fn(),
    onLeavingIW: jest.fn(),
    registerUndoChange: jest.fn(() => ({ addEvent: jest.fn() })),
    render: jest.fn(),
    ironWill: false,
    rand: jest.fn(() => 0),
    getFeatureFlag: jest.fn(() => false),
    isReadOnly: jest.fn(() => false),
    ...overrides,
  };
  game.fulfillment = new FulfillmentManager(game);
  return game;
}

export function setStock(game, value) {
  game.resPool.get.mockImplementation((name) => ({
    value,
    maxValue: 1000,
    unlocked: true,
    name: name,
    title: name,
  }));
}
