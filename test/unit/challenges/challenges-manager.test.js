// Unit tests for classes.managers.ChallengesManager. Runs the manager against
// a fake game: no GamePage boot, no DOM, direct API calls only.
import { classes, com } from "@/test/helpers/namespaces";
import { expectRegistered, installDojoStubs } from "@/test/helpers/dojo";

const getLimitedDR = (effect, limit) => {
  const absEffect = Math.abs(effect);
  const maxUndiminished = 0.75 * limit;
  if (absEffect <= maxUndiminished) {
    return effect < 0 ? -absEffect : absEffect;
  }
  const diminishedPortion = absEffect - maxUndiminished;
  const delta = 0.25 * limit;
  const diminishedEffect = (1 - delta / (diminishedPortion + delta)) * delta;
  const totalEffect = maxUndiminished + diminishedEffect;
  return effect < 0 ? -totalEffect : totalEffect;
};

describe("classes.managers.ChallengesManager", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installDojoStubs();
  });

  afterEach(() => {
    restoreDojo();
  });

  const newGame = () => {
    const vsu = {};
    const policies = {};
    const resources = {};
    const buildingExts = {};
    const workshopUpgrades = {};
    return {
      id: "fake-game",
      ironWill: false,
      opts: { compressSaveFile: false },
      msg: jest.fn(),
      unlock: jest.fn(),
      upgrade: jest.fn(),
      calculateAllEffects: jest.fn(),
      resetAutomatic: jest.fn(),
      getLimitedDR,
      getEffect: jest.fn(() => 0),
      getFeatureFlag: jest.fn(() => true),
      ui: { confirm: jest.fn() },
      resPool: {
        get: jest.fn(
          (name) => resources[name] || (resources[name] = { value: 0 }),
        ),
      },
      bld: {
        cathPollution: 1,
        effectsBase: {},
        pollutionEffects: {},
        get: jest.fn(() => ({ val: 0, on: 0, stage: 0 })),
        getBuildingExt: jest.fn(
          (name) =>
            buildingExts[name] ||
            (buildingExts[name] = {
              meta: { val: 0, effects: { tradeRatio: 0 } },
            }),
        ),
      },
      space: {
        getPlanet: jest.fn(() => ({ reached: false })),
        getBuilding: jest.fn(() => ({ val: 0 })),
      },
      workshop: {
        get: jest.fn(
          (name) =>
            workshopUpgrades[name] ||
            (workshopUpgrades[name] = { unlocked: false, researched: false }),
        ),
      },
      time: {
        getVSU: jest.fn((name) => vsu[name] || (vsu[name] = { val: 0, on: 0 })),
      },
      science: {
        getPolicy: jest.fn(
          (name) =>
            policies[name] ||
            (policies[name] = { researched: false, unlocked: false }),
        ),
      },
      achievements: { unlockBadge: jest.fn() },
      diplomacy: { baseManpowerCost: 0 },
      stats: { getStatCurrent: jest.fn(() => ({ val: 0 })) },
      village: {
        leader: null,
        jobNames: ["forest"],
        sim: { hadKittenHunters: false },
      },
      villageTab: { requestCensusRefresh: jest.fn() },
      challenges: null,
    };
  };

  const newManager = (game) => {
    const sut = new classes.managers.ChallengesManager(game);
    game.challenges = sut;
    sut.resetState();
    return sut;
  };

  const providerOf = (sut) => sut.meta[0].provider;

  it("is registered under its dotted path", () => {
    expectRegistered("classes.managers.ChallengesManager");
  });

  it("constructor registers a custom provider and a reserves manager", () => {
    const game = newGame();
    const sut = new classes.managers.ChallengesManager(game);

    expect(sut.meta.length).toBe(1);
    expect(typeof sut.meta[0].provider.getEffect).toBe("function");
    expect(sut.reserves).toBeInstanceOf(classes.ReservesManager);
  });

  it("provider returns 0 for challenges without effects", () => {
    const game = newGame();
    const sut = newManager(game);

    expect(
      providerOf(sut).getEffect(sut.getChallenge("ironWill"), "anyEffect"),
    ).toBe(0);
  });

  it("provider returns 0 for effects a challenge does not define", () => {
    const game = newGame();
    const sut = newManager(game);

    expect(
      providerOf(sut).getEffect(
        sut.getChallenge("winterIsComing"),
        "unknownEffect",
      ),
    ).toBe(0);
  });

  it("provider stacks effect values with completions and applies LDR", () => {
    const game = newGame();
    const sut = newManager(game);
    const winter = sut.getChallenge("winterIsComing");

    winter.calculateEffects(winter, game);
    winter.on = 2;
    expect(providerOf(sut).getEffect(winter, "springCatnipRatio")).toBeCloseTo(
      0.1,
    );

    winter.on = 100;
    expect(providerOf(sut).getEffect(winter, "springCatnipRatio")).toBeCloseTo(
      1.9375,
    );
  });

  it("provider returns noStack effects without multiplying by completions", () => {
    const game = newGame();
    const sut = newManager(game);
    const tears = sut.getChallenge("unicornTears");

    tears.on = 3;
    tears.active = true;
    tears.calculateEffects(tears, game);

    expect(
      providerOf(sut).getEffect(tears, "bonfireTearsPriceRatioChallenge"),
    ).toBeCloseTo(1.29);
  });

  it("provider clamps effect magnitude while keeping its sign", () => {
    const game = newGame();
    const sut = newManager(game);

    const years = sut.getChallenge("1000Years");
    years.active = false;
    years.calculateEffects(years, game);
    years.on = 50;
    expect(providerOf(sut).getEffect(years, "heatEfficiency")).toBe(3);

    const pacifism = sut.getChallenge("pacifism");
    pacifism.on = 20;
    pacifism.active = true;
    pacifism.calculateEffects(pacifism, game);
    expect(providerOf(sut).getEffect(pacifism, "weaponEfficency")).toBe(-1);
  });

  it("winterIsComing calculateEffects swaps values with activity", () => {
    const game = newGame();
    const sut = newManager(game);
    const winter = sut.getChallenge("winterIsComing");

    winter.calculateEffects(winter, game);
    expect(winter.effects.springCatnipRatio).toBeCloseTo(0.05);
    expect(winter.effects.summerSolarFarmRatio).toBeCloseTo(0.05);
    expect(winter.effects.coldChance).toBe(0);
    expect(winter.effects.coldHarshness).toBe(0);

    winter.active = true;
    winter.calculateEffects(winter, game);
    expect(winter.effects.springCatnipRatio).toBe(0);
    expect(winter.effects.summerSolarFarmRatio).toBe(0);
    expect(winter.effects.coldChance).toBeCloseTo(0.05);
    expect(winter.effects.coldHarshness).toBeCloseTo(-0.02);
  });

  it("atheism calculateEffects swaps values with activity", () => {
    const game = newGame();
    const sut = newManager(game);
    const atheism = sut.getChallenge("atheism");

    atheism.active = true;
    atheism.calculateEffects(atheism, game);
    expect(atheism.effects.faithSolarRevolutionBoost).toBe(0);
    expect(atheism.effects.cultureMaxChallenge).toBe(-250);
    expect(atheism.effects.scienceMaxChallenge).toBe(-500);
    expect(atheism.effects.challengeHappiness).toBeCloseTo(-0.5);
    expect(atheism.effects.manpowerMaxChallenge).toBe(-125);

    atheism.active = false;
    atheism.calculateEffects(atheism, game);
    expect(atheism.effects.faithSolarRevolutionBoost).toBeCloseTo(0.1);
    expect(atheism.effects.cultureMaxChallenge).toBe(0);
    expect(atheism.effects.scienceMaxChallenge).toBe(0);
    expect(atheism.effects.challengeHappiness).toBe(0);
    expect(atheism.effects.manpowerMaxChallenge).toBe(0);
  });

  it("1000Years calculateEffects swaps values and publishes its change", () => {
    const game = newGame();
    const sut = newManager(game);
    const years = sut.getChallenge("1000Years");
    const changed = [];
    const handle = subscribe("challenges/challengeChanged", (name) =>
      changed.push(name),
    );

    years.active = true;
    years.calculateEffects(years, game);
    unsubscribe(handle);
    expect(years.effects.shatterCostReduction).toBe(0);
    expect(years.effects.shatterCostIncreaseChallenge).toBeCloseTo(0.5);
    expect(years.effects.shatterVoidCost).toBeCloseTo(0.4);
    expect(years.effects.temporalPressCap).toBe(0);
    expect(years.effects.heatEfficiency).toBe(0);
    expect(years.effects.heatCompression).toBe(0);
    expect(changed).toEqual(["1000Years"]);

    years.active = false;
    years.calculateEffects(years, game);
    expect(years.effects.shatterCostReduction).toBeCloseTo(-0.02);
    expect(years.effects.shatterCostIncreaseChallenge).toBe(0);
    expect(years.effects.shatterVoidCost).toBe(0);
    expect(years.effects.temporalPressCap).toBe(10);
    expect(years.effects.heatEfficiency).toBeCloseTo(0.1);
    expect(years.effects.heatCompression).toBeCloseTo(0.05);
  });

  it("blackSky calculateEffects toggles calciner price rules and penalty", () => {
    const game = newGame();
    const sut = newManager(game);
    const blackSky = sut.getChallenge("blackSky");
    const changed = [];
    const handle = subscribe("challenges/challengeChanged", (name) =>
      changed.push(name),
    );

    blackSky.active = true;
    blackSky.on = 4;
    blackSky.calculateEffects(blackSky, game);
    unsubscribe(handle);
    expect(blackSky.effects.corruptionBoostRatioChallenge).toBe(0);
    expect(blackSky.effects.bskSattelitePenalty).toBeCloseTo(0.4);
    expect(game.bld.getBuildingExt("calciner").meta.priceRules).toBe(true);
    expect(changed).toEqual(["blackSky"]);

    game.ironWill = true;
    blackSky.calculateEffects(blackSky, game);
    expect(blackSky.effects.bskSattelitePenalty).toBe(0);

    game.ironWill = false;
    blackSky.active = false;
    blackSky.calculateEffects(blackSky, game);
    expect(blackSky.effects.corruptionBoostRatioChallenge).toBeCloseTo(0.1);
    expect(blackSky.effects.bskSattelitePenalty).toBe(0);
    expect(game.bld.getBuildingExt("calciner").meta.priceRules).toBeUndefined();
  });

  it("pacifism calculateEffects applies fake-bought steamworks scaling", () => {
    const game = newGame();
    const sut = newManager(game);
    const pacifism = sut.getChallenge("pacifism");

    pacifism.active = true;
    pacifism.on = 0;
    pacifism.calculateEffects(pacifism, game);
    expect(pacifism.effects.steamworksFakeBought).toBe(1);

    pacifism.on = 2;
    pacifism.calculateEffects(pacifism, game);
    expect(pacifism.effects.steamworksFakeBought).toBeCloseTo(1.5);
    expect(pacifism.effects.alicornPerTickRatio).toBe(0);
    expect(pacifism.effects.tradeKnowledge).toBe(0);
    expect(pacifism.effects.weaponEfficency).toBeCloseTo(-0.1);
    expect(pacifism.effects.policyFakeBought).toBe(1);
    expect(pacifism.effects.embassyFakeBought).toBe(1);
    expect(game.bld.getBuildingExt("steamworks").meta.priceRules).toBe(true);

    pacifism.active = false;
    pacifism.calculateEffects(pacifism, game);
    expect(pacifism.effects.alicornPerTickRatio).toBeCloseTo(0.1);
    expect(pacifism.effects.tradeKnowledge).toBe(1);
    expect(pacifism.effects.weaponEfficency).toBe(0);
    expect(pacifism.effects.policyFakeBought).toBe(0);
    expect(pacifism.effects.embassyFakeBought).toBe(0);
    expect(pacifism.effects.steamworksFakeBought).toBe(0);
    expect(
      game.bld.getBuildingExt("steamworks").meta.priceRules,
    ).toBeUndefined();
  });

  it("getTradeBonusEffect is 0 without completions or while active", () => {
    const game = newGame();
    const sut = newManager(game);
    const pacifism = sut.getChallenge("pacifism");

    expect(pacifism.getTradeBonusEffect(game)).toBe(0);

    pacifism.on = 1;
    pacifism.active = true;
    expect(pacifism.getTradeBonusEffect(game)).toBe(0);
  });

  it("getTradeBonusEffect scales tradepost ratio with knowledge", () => {
    const game = newGame();
    const sut = newManager(game);
    const tradepost = { val: 10, effects: { tradeRatio: 2 } };
    game.bld.getBuildingExt = jest.fn((name) =>
      name === "tradepost" ? { meta: tradepost } : { meta: { val: 0 } },
    );
    const pacifism = sut.getChallenge("pacifism");

    pacifism.on = 1;
    pacifism.active = false;
    expect(pacifism.getTradeBonusEffect(game)).toBeCloseTo(1.98);
  });

  it("updateTradeKnowledgeRatio refreshes the stored effect", () => {
    const game = newGame();
    const sut = newManager(game);
    const tradepost = { val: 10, effects: { tradeRatio: 2 } };
    game.bld.getBuildingExt = jest.fn((name) =>
      name === "tradepost" ? { meta: tradepost } : { meta: { val: 0 } },
    );
    const pacifism = sut.getChallenge("pacifism");

    pacifism.on = 1;
    pacifism.active = false;
    pacifism.updateTradeKnowledgeRatio(pacifism, game);
    expect(pacifism.effects.tradeKnowledgeRatio).toBeCloseTo(1.98);

    tradepost.val = 100;
    pacifism.updateTradeKnowledgeRatio(pacifism, game);
    expect(pacifism.effects.tradeKnowledgeRatio).toBeCloseTo(2 * 6.93);
  });

  it("unicornTears calculateEffects zeroes everything when the flag is off", () => {
    const game = newGame();
    game.getFeatureFlag = jest.fn(() => false);
    const sut = newManager(game);
    const tears = sut.getChallenge("unicornTears");

    tears.calculateEffects(tears, game);
    for (const effectName in tears.effects) {
      expect(tears.effects[effectName]).toBe(0);
    }
  });

  it("unicornTears calculateEffects swaps challenge prices with activity", () => {
    const game = newGame();
    const sut = newManager(game);
    const tears = sut.getChallenge("unicornTears");

    tears.active = true;
    tears.on = 1;
    tears.calculateEffects(tears, game);
    expect(tears.effects.bonfireTearsPriceRatioChallenge).toBeCloseTo(1.23);
    expect(tears.effects.scienceTearsPricesChallenge).toBeCloseTo(0.25);
    expect(tears.effects.workshopTearsPricesChallenge).toBeCloseTo(0.01);
    expect(tears.effects.cathPollutionPerTearOvercapped).toBe(3);
    expect(tears.effects.unicornsMax).toBe(10);
    expect(tears.effects.tearsMax).toBe(1);
    expect(tears.effects.alicornMax).toBeCloseTo(0.2);
    expect(tears.effects.zigguratIvoryPriceRatio).toBe(0);

    tears.active = false;
    tears.calculateEffects(tears, game);
    expect(tears.effects.bonfireTearsPriceRatioChallenge).toBe(0);
    expect(tears.effects.scienceTearsPricesChallenge).toBe(0);
    expect(tears.effects.workshopTearsPricesChallenge).toBe(0);
    expect(tears.effects.cathPollutionPerTearOvercapped).toBe(0);
    expect(tears.effects.unicornsMax).toBe(0);
    expect(tears.effects.tearsMax).toBe(0);
    expect(tears.effects.alicornMax).toBe(0);
    expect(tears.effects.zigguratIvoryPriceRatio).toBeCloseTo(-0.003);
  });

  it("postApocalypse calculateEffects toggles field price rules", () => {
    const game = newGame();
    const sut = newManager(game);
    const pa = sut.getChallenge("postApocalypse");

    pa.active = true;
    pa.calculateEffects(pa, game);
    expect(pa.effects.arrivalSlowdown).toBe(10);
    expect(pa.effects.cryochamberSupport).toBe(1);
    expect(game.bld.getBuildingExt("field").meta.priceRules).toBe(true);

    pa.active = false;
    pa.calculateEffects(pa, game);
    expect(pa.effects.arrivalSlowdown).toBe(0);
    expect(pa.effects.cryochamberSupport).toBe(1);
    expect(game.bld.getBuildingExt("field").meta.priceRules).toBeUndefined();
  });

  it("update completes an active challenge whose condition is met", () => {
    const game = newGame();
    game.space.getPlanet = jest.fn(() => ({ reached: true }));
    const sut = newManager(game);
    const winter = sut.getChallenge("winterIsComing");

    winter.active = true;
    sut.update();

    expect(winter.researched).toBe(true);
    expect(winter.on).toBe(1);
    expect(winter.active).toBe(false);
    expect(game.msg).toHaveBeenCalledWith(
      "$challendge.btn.log.message.on.complete$[$challendge.winterIsComing.label$]",
    );
    expect(game.calculateAllEffects).toHaveBeenCalled();
  });

  it("update ignores challenges that are not active", () => {
    const game = newGame();
    game.space.getPlanet = jest.fn(() => ({ reached: true }));
    const sut = newManager(game);

    sut.update();

    expect(sut.getChallenge("winterIsComing").researched).toBe(false);
    expect(game.msg).not.toHaveBeenCalled();
  });

  it("update completes anarchy and requests a census refresh", () => {
    const game = newGame();
    game.bld.get = jest.fn((name) =>
      name === "aiCore" ? { val: 1 } : { val: 0 },
    );
    const sut = newManager(game);
    const anarchy = sut.getChallenge("anarchy");

    anarchy.active = true;
    sut.update();

    expect(anarchy.researched).toBe(true);
    expect(game.villageTab.requestCensusRefresh).toHaveBeenCalled();
  });

  it("update completes energy only when every condition holds", () => {
    const game = newGame();
    const sut = newManager(game);
    const energy = sut.getChallenge("energy");

    energy.active = true;
    sut.update();
    expect(energy.researched).toBe(false);

    game.bld.get = jest.fn((name) => ({
      val: 1,
      stage: name === "pasture" || name === "aqueduct" ? 1 : 0,
    }));
    game.space.getBuilding = jest.fn(() => ({ val: 1 }));
    game.workshop.get = jest.fn(() => ({ researched: true }));
    sut.update();

    expect(energy.researched).toBe(true);
  });

  it("update completes blackSky when beacons exceed completions", () => {
    const game = newGame();
    const sut = newManager(game);
    const blackSky = sut.getChallenge("blackSky");

    blackSky.active = true;
    blackSky.on = 0;
    game.space.getBuilding = jest.fn((name) =>
      name === "spaceBeacon" ? { val: 3 } : { val: 0 },
    );
    sut.update();
    expect(blackSky.researched).toBe(true);
    expect(blackSky.on).toBe(1);

    blackSky.active = true;
    blackSky.researched = false;
    game.space.getBuilding = jest.fn((name) =>
      name === "spaceBeacon" ? { val: 1 } : { val: 0 },
    );
    sut.update();
    expect(blackSky.researched).toBe(false);
  });

  it("update completes postApocalypse with zero pollution and unwinds it", () => {
    const game = newGame();
    game.bld.cathPollution = 0;
    const sut = newManager(game);
    const pa = sut.getChallenge("postApocalypse");

    pa.active = true;
    sut.update();

    expect(pa.researched).toBe(true);
    expect(game.bld.effectsBase.hutFakeBought).toBe(0);
    expect(game.bld.effectsBase.logHouseFakeBought).toBe(0);
    expect(game.bld.effectsBase.mansionFakeBought).toBe(0);
    expect(game.bld.pollutionEffects.pollutionDissipationRatio).toBe(1e-7);
    expect(game.science.getPolicy("terraformingInsight").unlocked).toBe(true);
    expect(game.science.getPolicy("cryochamberExtraction").unlocked).toBe(true);
  });

  it("update completes unicornTears on necrocorns", () => {
    const game = newGame();
    game.resPool.get = jest.fn((name) =>
      name === "necrocorn" ? { value: 1 } : { value: 0 },
    );
    const sut = newManager(game);
    const tears = sut.getChallenge("unicornTears");

    tears.active = true;
    sut.update();

    expect(tears.researched).toBe(true);
  });

  it("onRunReset completes atheism and badges ivoryTower under iron will", () => {
    const game = newGame();
    game.ironWill = true;
    game.time.getVSU("cryochambers").on = 1;
    const sut = newManager(game);
    const atheism = sut.getChallenge("atheism");

    atheism.active = true;
    sut.onRunReset();

    expect(atheism.researched).toBe(true);
    expect(atheism.on).toBe(1);
    expect(atheism.active).toBe(false);
    expect(game.achievements.unlockBadge).toHaveBeenCalledWith("ivoryTower");
  });

  it("onRunReset does not badge ivoryTower without iron will", () => {
    const game = newGame();
    game.time.getVSU("cryochambers").on = 1;
    const sut = newManager(game);
    const atheism = sut.getChallenge("atheism");

    atheism.active = true;
    sut.onRunReset();

    expect(atheism.researched).toBe(true);
    expect(game.achievements.unlockBadge).not.toHaveBeenCalled();
  });

  it("onRunReset badges cleanPaws only for peaceful trade runs", () => {
    const game = newGame();
    const sut = newManager(game);
    const pacifism = sut.getChallenge("pacifism");

    game.science.getPolicy("outerSpaceTreaty").researched = true;
    pacifism.active = true;
    sut.onRunReset();
    expect(game.achievements.unlockBadge).not.toHaveBeenCalled();
    expect(pacifism.researched).toBe(true);
    pacifism.researched = false;

    game.diplomacy.baseManpowerCost = 1;
    game.village.sim.hadKittenHunters = true;
    pacifism.active = true;
    sut.onRunReset();
    expect(game.achievements.unlockBadge).not.toHaveBeenCalled();
    pacifism.researched = false;

    game.village.sim.hadKittenHunters = false;
    pacifism.active = true;
    sut.onRunReset();
    expect(game.achievements.unlockBadge).not.toHaveBeenCalled();
    pacifism.researched = false;

    game.stats.getStatCurrent = jest.fn(() => ({ val: 5 }));
    pacifism.active = true;
    sut.onRunReset();
    expect(game.achievements.unlockBadge).toHaveBeenCalledWith("cleanPaws");
    expect(pacifism.researched).toBe(true);
  });

  it("findRuins is a safe no-op", () => {
    const game = newGame();
    const sut = newManager(game);
    const pa = sut.getChallenge("postApocalypse");

    expect(() => pa.findRuins(pa, game)).not.toThrow();
  });

  it("update locks unicornTears when the feature flag is disabled", () => {
    const game = newGame();
    game.getFeatureFlag = jest.fn(() => false);
    const sut = newManager(game);
    const tears = sut.getChallenge("unicornTears");

    tears.active = true;
    tears.pending = true;
    tears.unlocked = true;
    sut.update();

    expect(tears.active).toBe(false);
    expect(tears.pending).toBe(false);
    expect(tears.unlocked).toBe(false);
  });

  it("update unlocks alicornStable at 15 alicorns during unicornTears", () => {
    const game = newGame();
    const sut = newManager(game);
    const tears = sut.getChallenge("unicornTears");
    tears.active = true;
    game.resPool.get("alicorn").value = 15;

    sut.update();
    expect(game.unlock).toHaveBeenCalledWith({ upgrades: ["alicornStable"] });

    game.unlock.mockClear();
    game.workshop.get("alicornStable").unlocked = true;
    sut.update();
    expect(game.unlock).not.toHaveBeenCalled();

    game.workshop.get("alicornStable").unlocked = false;
    game.resPool.get("alicorn").value = 14;
    sut.update();
    expect(game.unlock).not.toHaveBeenCalled();
  });

  it("update syncs the ironWill challenge with the game mode", () => {
    const game = newGame();
    game.ironWill = true;
    const sut = newManager(game);

    sut.update();
    expect(sut.getChallenge("ironWill").active).toBe(true);

    game.ironWill = false;
    sut.update();
    expect(sut.getChallenge("ironWill").active).toBe(false);
  });

  it("anyChallengeActive reflects whether any challenge is running", () => {
    const game = newGame();
    const sut = newManager(game);

    expect(sut.anyChallengeActive()).toBe(false);

    sut.getChallenge("anarchy").active = true;
    expect(sut.anyChallengeActive()).toBe(true);
  });

  it("getCountPending counts challenges marked as pending", () => {
    const game = newGame();
    const sut = newManager(game);

    expect(sut.getCountPending()).toBe(0);

    sut.getChallenge("winterIsComing").pending = true;
    sut.getChallenge("anarchy").pending = true;
    expect(sut.getCountPending()).toBe(2);
  });

  it("save filters challenge metadata to the exact saved fields", () => {
    const game = newGame();
    const sut = newManager(game);
    const anarchy = sut.getChallenge("anarchy");
    anarchy.on = 2;
    anarchy.unlocked = true;
    anarchy.active = true;
    anarchy.researched = false;

    const saveData = {};
    sut.save(saveData);

    expect(saveData.challenges.challenges[2]).toEqual({
      name: "anarchy",
      researched: false,
      on: 2,
      unlocked: true,
      active: true,
    });
    expect(saveData.challenges.reserves).toEqual({
      reserveKittens: [],
      reserveResources: {},
      reserveCryochambers: 0,
      ironWillClaim: undefined,
    });
  });

  it("save serializes reserve kittens through their own save", () => {
    const game = newGame();
    const sut = newManager(game);
    const kittenSave = jest.fn(() => "kitten-packet");
    sut.reserves.reserveKittens.push({ save: kittenSave });

    const saveData = {};
    sut.save(saveData);

    expect(kittenSave).toHaveBeenCalledWith(false, ["forest"]);
    expect(saveData.challenges.reserves.reserveKittens).toEqual([
      "kitten-packet",
    ]);
  });

  it("load returns early without challenge data", () => {
    const game = newGame();
    const sut = newManager(game);

    expect(() => sut.load({})).not.toThrow();
    expect(game.unlock).not.toHaveBeenCalled();
  });

  it("load applies metadata, the legacy researched fix, and currentChallenge", () => {
    const game = newGame();
    const sut = newManager(game);

    sut.load({
      challenges: {
        challenges: [
          { name: "anarchy", on: 2, unlocked: true, researched: true },
          { name: "energy", on: 0, unlocked: true, researched: true },
        ],
        currentChallenge: "anarchy",
      },
    });

    const anarchy = sut.getChallenge("anarchy");
    expect(anarchy.on).toBe(2);
    expect(anarchy.unlocked).toBe(true);
    expect(anarchy.active).toBe(true);

    const energy = sut.getChallenge("energy");
    expect(energy.on).toBe(1);
  });

  it("load unlocks completed challenges that are not running", () => {
    const game = newGame();
    const sut = newManager(game);

    sut.load({
      challenges: {
        challenges: [
          { name: "1000Years", on: 1, unlocked: true, researched: true },
        ],
      },
    });

    expect(game.unlock).toHaveBeenCalledWith(
      sut.getChallenge("1000Years").unlocks,
    );

    game.unlock.mockClear();
    sut.getChallenge("1000Years").active = true;
    sut.load({
      challenges: {
        challenges: [
          { name: "1000Years", on: 1, unlocked: true, researched: true },
        ],
      },
    });
    expect(game.unlock).not.toHaveBeenCalled();
  });

  it("load restores reserve kittens in order with a cryochamber fallback", () => {
    const game = newGame();
    const sut = newManager(game);
    const kittenData = (name) => ({
      name,
      surname: "Cat",
      age: 5,
      trait: { name: "scientist" },
      skills: {},
    });

    sut.load({
      challenges: {
        challenges: [],
        reserves: {
          reserveKittens: [kittenData("A"), kittenData("B")],
          reserveResources: { wood: 5 },
        },
      },
    });

    expect(sut.reserves.reserveKittens.length).toBe(2);
    expect(sut.reserves.reserveKittens[0].name).toBe("A");
    expect(sut.reserves.reserveKittens[1].name).toBe("B");
    expect(sut.reserves.reserveKittens[0]).toBeInstanceOf(
      com.nuclearunicorn.game.village.Kitten,
    );
    expect(sut.reserves.reserveResources).toEqual({ wood: 5 });
    expect(sut.reserves.reserveCryochambers).toBe(2);
  });

  it("load keeps an explicit reserveCryochambers count", () => {
    const game = newGame();
    const sut = newManager(game);

    sut.load({
      challenges: {
        challenges: [],
        reserves: {
          reserveKittens: [],
          reserveResources: {},
          reserveCryochambers: 3,
        },
      },
    });

    expect(sut.reserves.reserveCryochambers).toBe(3);
  });

  it("researchChallenge unlocks challenge rewards and recalculates", () => {
    const game = newGame();
    const sut = newManager(game);
    const years = sut.getChallenge("1000Years");
    years.active = true;

    sut.researchChallenge("1000Years");

    expect(years.researched).toBe(true);
    expect(years.on).toBe(1);
    expect(years.active).toBe(false);
    expect(game.msg).toHaveBeenCalledWith(
      "$challendge.btn.log.message.on.complete$[$challendge.1000Years.label$]",
    );
    expect(game.unlock).toHaveBeenCalledWith(years.unlocks);
    expect(game.calculateAllEffects).toHaveBeenCalled();
  });

  it("researchChallenge ignores challenges that are not active", () => {
    const game = newGame();
    const sut = newManager(game);

    sut.researchChallenge("1000Years");

    expect(sut.getChallenge("1000Years").researched).toBe(false);
    expect(game.msg).not.toHaveBeenCalled();
  });

  it("applyPending warns when resetting into both winter and post apocalypse", () => {
    const game = newGame();
    game.time.getVSU("cryochambers").val = 1;
    const sut = newManager(game);
    sut.getChallenge("postApocalypse").pending = true;
    sut.getChallenge("winterIsComing").pending = true;
    const calculateReserves = jest.fn();
    sut.reserves.calculateReserves = calculateReserves;

    sut.applyPending(false);

    expect(game.ui.confirm).toHaveBeenCalledTimes(1);
    const [title, message, onConfirm] = game.ui.confirm.mock.calls[0];
    expect(title).toBe("$challendge.btn.confirmation.title$");
    expect(message).toBe(
      "$challendge.btn.confirmation.msg$" +
        "$challendge.btn.confirmation_postApocalypse_winterIsComing.msg$",
    );

    const chronosphere = { val: 5, on: 3 };
    game.bld.get = jest.fn((name) =>
      name === "chronosphere" ? chronosphere : { val: 1, on: 1 },
    );
    onConfirm.call({ game });

    expect(calculateReserves).toHaveBeenCalledWith(false);
    expect(chronosphere.val).toBe(0);
    expect(chronosphere.on).toBe(0);
    expect(game.time.getVSU("cryochambers").val).toBe(1);
    expect(game.resetAutomatic).toHaveBeenCalled();
  });

  it("applyPending wipes cryochambers on a normal reset and keeps leaders", () => {
    const game = newGame();
    const sut = newManager(game);
    sut.getChallenge("anarchy").pending = true;
    const leader = { isLeader: true };
    game.village.leader = leader;
    const calculateReserves = jest.fn();
    sut.reserves.calculateReserves = calculateReserves;

    sut.applyPending(false);

    const [, , onConfirm] = game.ui.confirm.mock.calls[0];
    expect(game.ui.confirm.mock.calls[0][1]).toBe(
      "$challendge.btn.confirmation.msg$",
    );
    onConfirm.call({ game });

    expect(calculateReserves).toHaveBeenCalledWith(false);
    expect(game.time.getVSU("cryochambers").val).toBe(0);
    expect(game.time.getVSU("cryochambers").on).toBe(0);
    expect(game.village.leader).toBe(leader);
    expect(game.resetAutomatic).toHaveBeenCalled();
  });

  it("applyPending wipes cryochambers when iron will is pending", () => {
    const game = newGame();
    const sut = newManager(game);
    sut.getChallenge("postApocalypse").pending = true;
    const calculateReserves = jest.fn();
    sut.reserves.calculateReserves = calculateReserves;

    sut.applyPending(true);

    const [, , onConfirm] = game.ui.confirm.mock.calls[0];
    onConfirm.call({ game });

    expect(calculateReserves).toHaveBeenCalledWith(true);
    expect(game.time.getVSU("cryochambers").val).toBe(0);
    expect(game.time.getVSU("cryochambers").on).toBe(0);
  });

  it("applyPending keeps cryochambers when anarchy follows post apocalypse", () => {
    const game = newGame();
    game.time.getVSU("cryochambers").val = 2;
    game.time.getVSU("cryochambers").on = 2;
    const sut = newManager(game);
    sut.getChallenge("postApocalypse").pending = true;
    sut.getChallenge("anarchy").pending = true;
    game.village.leader = { isLeader: true };

    sut.applyPending(false);

    const [, , onConfirm] = game.ui.confirm.mock.calls[0];
    onConfirm.call({ game });

    expect(game.time.getVSU("cryochambers").val).toBe(2);
    expect(game.time.getVSU("cryochambers").on).toBe(2);
    expect(game.village.leader).toBe(null);
  });

  it("applyPending does nothing when the confirmation is cancelled", () => {
    const game = newGame();
    const sut = newManager(game);

    sut.applyPending(false);

    const onCancel = game.ui.confirm.mock.calls[0][3];
    onCancel();

    expect(game.resetAutomatic).not.toHaveBeenCalled();
  });
});
