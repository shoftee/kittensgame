import hoglasave from "../res/save.js";

describe("game", () => {
  let game;

  beforeEach(() => {
    global.gamePage = global.game = new com.nuclearunicorn.game.ui.GamePage();
    game = global.game;

    global.newrelic = {
      addPageAction: jest.fn(),
      addRelease: jest.fn(),
      setCustomAttribute: jest.fn(),
      setErrorHandler: jest.fn(),
    };

    //TODO: use special UI system specifically for unit tests
    game.setUI(new classes.ui.UISystem("gameContainerId"));

    //TODO: this seems to be mandatory to set up some internal props like build.meta.val/on and stuff
    //We need to make it a part of our default initialization
    game.resetState();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test("basic sanity check, game must load hoglasave without crashing", () => {
    LCstorage["com.nuclearunicorn.kittengame.savedata"] = hoglasave;

    const loadResult = game.load();
    expect(loadResult).toBe(true);
    game.resetState(); // drop state to avoid messing up future tests
  });

  describe("com.nuclearunicorn.game.village.Kitten statics", () => {
    test("SAVE_PACKET_OFFSET is 100", () => {
      expect(com.nuclearunicorn.game.village.Kitten.SAVE_PACKET_OFFSET).toBe(
        100,
      );
    });

    test("SEED_MAX is 999999", () => {
      expect(com.nuclearunicorn.game.village.Kitten.SEED_MAX).toBe(999999);
    });
  });

  // HELPER FUNCTIONS TO REDUCE BOILERPLATE
  /**
   * NOTE: Requires some resources to be available beforehead
   *
   * @param {*} id
   * @param {*} val
   */
  const build = (id, val) => {
    //TODO:  extract controller logic from bld.undo to getController
    const controller = new classes.ui.btn.BuildingBtnModernController(game);
    const model = controller.fetchModel({
      key: id,
      building: id,
    });
    controller.build(model, val);
  };

  const get = (id) => {
    const controller = new classes.ui.btn.StagingBldBtnController(game);
    const model = controller.fetchModel({
      key: id,
      building: id,
    });
    return model;
  };

  test("New kittens save seed-generated attributes by seed", () => {
    game.village.sim.addKitten();

    const kitten = game.village.sim.kittens[0];
    const generatedAttributes = {
      name: kitten.name,
      surname: kitten.surname,
      age: kitten.age,
      trait: kitten.trait.name,
      color: kitten.color,
      variety: kitten.variety,
      rarity: kitten.rarity,
    };
    kitten.job = "woodcutter";
    kitten.skills.woodcutter = 100;
    kitten.exp = 25;
    kitten.rank = 1;
    kitten.favorite = true;

    expect(kitten.seed).toBeGreaterThanOrEqual(0);
    expect(kitten.seed).toBeLessThanOrEqual(999999);

    const saveData = kitten.save(true, game.village.jobNames);

    expect(saveData.seed).toBe(kitten.seed);
    // this is currently still present for backwards compatibility
    expect(saveData.ssn).toBeDefined();

    expect(saveData.name).toBeUndefined();
    expect(saveData.surname).toBeUndefined();

    const loadedKitten = new com.nuclearunicorn.game.village.Kitten();
    loadedKitten.load(saveData, game.village.jobNames);

    expect(loadedKitten.name).toBe(generatedAttributes.name);
    expect(loadedKitten.surname).toBe(generatedAttributes.surname);
    expect(loadedKitten.age).toBe(generatedAttributes.age);
    expect(loadedKitten.trait.name).toBe(generatedAttributes.trait);
    expect(loadedKitten.color).toBe(generatedAttributes.color);
    expect(loadedKitten.variety).toBe(generatedAttributes.variety);
    expect(loadedKitten.rarity).toBe(generatedAttributes.rarity);
    expect(loadedKitten.job).toBe("woodcutter");
    expect(loadedKitten.skills.woodcutter).toBe(100);
    expect(loadedKitten.exp).toBe(25);
    expect(loadedKitten.rank).toBe(1);
    expect(loadedKitten.favorite).toBe(true);
  });

  test("Seedless kittens save and load generated attributes directly", () => {
    const kitten = new com.nuclearunicorn.game.village.Kitten();
    kitten.seed = null;
    kitten.name = "Legacy";
    kitten.surname = "Kitten";
    kitten.age = 42;
    kitten.trait = com.nuclearunicorn.game.village.Kitten.traits[2];
    kitten.color = 5;
    kitten.variety = 3;
    kitten.rarity = 2;

    const saveData = kitten.save(false, game.village.jobNames);

    expect(saveData.seed).toBeUndefined();
    expect(saveData.name).toBe("Legacy");
    expect(saveData.surname).toBe("Kitten");
    expect(saveData.age).toBe(42);
    expect(saveData.trait.name).toBe("engineer");
    expect(saveData.color).toBe(5);
    expect(saveData.variety).toBe(3);
    expect(saveData.rarity).toBe(2);

    const loadedKitten = new com.nuclearunicorn.game.village.Kitten(123456);
    loadedKitten.load(saveData, game.village.jobNames);

    expect(loadedKitten.seed).toBe(null);
    expect(loadedKitten.name).toBe("Legacy");
    expect(loadedKitten.surname).toBe("Kitten");
    expect(loadedKitten.age).toBe(42);
    expect(loadedKitten.trait.name).toBe("engineer");
    expect(loadedKitten.color).toBe(5);
    expect(loadedKitten.variety).toBe(3);
    expect(loadedKitten.rarity).toBe(2);
  });

  //----------------------------------
  //  Basic building and unlocks
  //  Effects and metadata processing
  //----------------------------------

  test("Building metadata effects should be correctly extracted", () => {
    game.resPool.get("wood").value = 10000;
    game.resPool.get("minerals").value = 10000;
    game.resPool.get("iron").value = 10000;

    build("lumberMill", 10);

    //updating cached effects should correctly update bld metadata
    game.bld.updateEffectCached();
    const bld = game.bld.getBuildingExt("lumberMill");
    expect(bld.meta.val).toBe(10);
    expect(game.getEffect("woodRatio")).toBe(1);

    //other managers should not interfere with effect calculation of game.bld
    game.updateCaches();
    expect(game.getEffect("woodRatio")).toBe(1);

    //let bldMeta = game.bld.get("lumberMill");
    //TODO: bldMeta effects seems to be polluted with unnecessery stuff, let's clean it up
  });

  //--------------------------------
  //      Basic faith stuff
  //--------------------------------
  test("Faith praising should correctly discard faith resoruce and update religion.faith", () => {
    game.resPool.get("faith").value = 1000;
    game.religion.praise();

    expect(game.resPool.get("faith").value).toBe(0.0001);
    expect(game.religion.faith).toBe(1000);
  });

  //--------------------------------
  //      Ecology tests
  //--------------------------------
  test("Pollution values must be sane", () => {
    //TODO: please add other effects there

    const bld = game.bld;
    const POL_LBASE = bld.getPollutionLevelBase();

    expect(POL_LBASE).toBeGreaterThanOrEqual(100000);

    bld.cathPollution = 100000;
    bld.update();

    const effects = bld.pollutionEffects;
    expect(effects["catnipPollutionRatio"]).toBe(0);
    expect(effects["pollutionHappines"]).toBe(0);

    //----------------------
    //level 0.5
    //----------------------

    bld.cathPollution = POL_LBASE / 2;
    bld.update();
    expect(bld.getPollutionLevel()).toBe(0);
    expect(effects["catnipPollutionRatio"]).toBeGreaterThanOrEqual(-0.1);
    expect(effects["pollutionHappines"]).toBe(0);

    //----------------------
    //~lvl 1
    //----------------------
    bld.cathPollution = POL_LBASE;
    bld.update();
    expect(bld.getPollutionLevel()).toBe(1);
    expect(effects["catnipPollutionRatio"]).toBeGreaterThanOrEqual(-0.2);
    expect(effects["pollutionHappines"]).toBe(0);

    //----------------------
    //  level 1.5
    //----------------------
    bld.cathPollution = (POL_LBASE * 10) / 2;
    bld.update();
    expect(bld.getPollutionLevel()).toBe(1);
    expect(effects["catnipPollutionRatio"]).toBeGreaterThanOrEqual(-0.225);
    expect(effects["pollutionHappines"]).toBe(-0); //wtf

    //1.75
    bld.cathPollution = POL_LBASE * 10 * 0.75;
    bld.update();
    expect(bld.getPollutionLevel()).toBe(1);
    expect(effects["pollutionHappines"]).toBeGreaterThanOrEqual(-10); //wtf

    //1.99
    //edge cases for high pollution/happiness
    bld.cathPollution = 95574995;
    bld.update();
    expect(bld.getPollutionLevel()).toBe(1);
    expect(effects["pollutionHappines"]).toBeGreaterThanOrEqual(-15);
    expect(effects["pollutionArrivalSlowdown"]).toBe(0);

    //----------------------
    //~lvl 2
    //----------------------
    bld.cathPollution = POL_LBASE * 10;
    bld.update();
    expect(bld.getPollutionLevel()).toBe(2);
    expect(effects["catnipPollutionRatio"]).toBeGreaterThanOrEqual(-0.25);
    expect(effects["pollutionHappines"]).toBeGreaterThanOrEqual(-20);
    expect(effects["pollutionArrivalSlowdown"]).toBe(0);

    //----------------------
    //~lvl 3
    //----------------------
    bld.cathPollution = POL_LBASE * 100;
    bld.update();
    expect(bld.getPollutionLevel()).toBe(3);
    expect(effects["catnipPollutionRatio"]).toBeGreaterThanOrEqual(-0.275);
    expect(effects["pollutionHappines"]).toBeGreaterThanOrEqual(-25);
    expect(effects["pollutionArrivalSlowdown"]).toBeLessThanOrEqual(10);

    //----------------------
    //~lvl 4
    //----------------------
    bld.cathPollution = POL_LBASE * 1000;
    bld.update();
    expect(bld.getPollutionLevel()).toBe(4);
    expect(effects["catnipPollutionRatio"]).toBeGreaterThanOrEqual(-0.3);
    expect(effects["pollutionHappines"]).toBeGreaterThanOrEqual(-30);
    expect(effects["pollutionArrivalSlowdown"]).toBeLessThanOrEqual(12);
    expect(effects["solarRevolutionPollution"]).toBe(-0);

    //----------------------
    //~lvl 4.9999999999
    //----------------------
    bld.cathPollution = POL_LBASE * 1000 * 100;
    bld.update();
    expect(bld.getPollutionLevel()).toBe(6);
    expect(effects["catnipPollutionRatio"]).toBeGreaterThanOrEqual(-0.35);
    expect(effects["pollutionHappines"]).toBeGreaterThanOrEqual(-35);
    expect(effects["pollutionArrivalSlowdown"]).toBeLessThanOrEqual(15);
    expect(effects["solarRevolutionPollution"]).toBeLessThanOrEqual(-1); //should never be > -1
  });

  //--------------------------------
  //      Reset test
  //--------------------------------
  test("Reset should assign a correct ammount of paragon and preserve certain upgrades", () => {
    //========= GENERAL RESET AND PARAGON ============
    game.resPool.get("faith").value = 100000;
    build("hut", 100);

    for (let i = 0; i < 100; i++) {
      game.village.sim.addKitten();
    }

    game.updateModel();

    expect(game.village.sim.kittens.length).toBe(100);
    {
      const saveData = game._resetInternal();

      //TODO: whatever assertions we want to do over save data
      expect(saveData.resources.length).toBe(1);
      expect(saveData.resources[0].name).toBe("paragon");
      expect(saveData.resources[0].value).toBe(30);
    }

    game.load();
    expect(game.resPool.get("paragon").value).toBe(30);
    //TBD: please add more reset test cases there

    //========= HOLY GENOCIDE ==================
    game.religion.getTU("holyGenocide").val = 2;
    game.religion.getTU("holyGenocide").on = 2;

    expect(game.religion.activeHolyGenocide).toBe(0);
    expect(game.getEffect("maxKittensRatio")).toBe(0);

    {
      const saveData = game._resetInternal();
      expect(saveData.religion.activeHolyGenocide).toBe(2);
    }
    game.load();

    game.globalEffectsCached = {};

    build("hut", 100);
    for (let i = 0; i < 100; i++) {
      game.village.sim.addKitten();
    }

    game.updateModel();
    game.updateCaches();

    //-------- test effects scaling on population ---------
    game.village.sim.assignJob("woodcutter", 100);
    game.updateResources();

    const hgProduction = game.getResourcePerTick("wood");
    const baselineProduction = game.village.getResProduction()["wood"];

    //HG-boosted production should be reasonably high, but not too high (25%, ~= of expected 0.02 * 10 bonus)
    expect(hgProduction).toBeGreaterThanOrEqual(0);
    expect(hgProduction).toBeGreaterThanOrEqual(baselineProduction);

    //do not forget to include paragon
    const paragonProductionRatio = game.prestige.getParagonProductionRatio();
    expect(hgProduction).toBeLessThanOrEqual(
      baselineProduction * (1 + paragonProductionRatio) * 100,
    );
    //-----------------------------------------------------

    expect(game.religion.getTU("holyGenocide").val).toBe(2);
    expect(game.getEffect("maxKittensRatio")).toBe(-0.02);
    expect(game.getEffect("simScalingRatio")).toBe(0.04);
    //game.village.maxKittensRatioApplied = true;
    //expect(game.resPool.get("kittens").maxValue).toBe(1);

    {
      const _saveData = game._resetInternal();
    }
    game.load();

    expect(game.resPool.get("paragon").value).toBe(64);

    //TODO: test on all ranges of HG, including 0, 10, 100, 1K and 4K, use helper function to set up HG vals
  });

  //--------------------------------
  //      Reset test
  //--------------------------------
  test("Safe infinity tests", () => {
    // -------- toDisplaySeconds ---------
    const tdsVector = [
      [55, "55$unit.s$"],
      [100000, "1$unit.d$ 3$unit.h$ 46$unit.m$ 40$unit.s$"],
      [-5, "0$unit.s$"], // clamp at zero
      [1e20, "3.17T$unit.y$"], // above a certain number of years, don't calculate days anymore
      [1e308, "3.17QWWM$unit.y$"], // should at least be accurate to the correct order of magnitude
      // eslint-disable-next-line no-loss-of-precision
      [2e308, "&infin;"],
    ];
    for (const [seconds, display] of tdsVector) {
      expect(game.toDisplaySeconds(seconds)).toBe(display);
    }

    // we'd like a test of _resetInternal here
    // it should do a reset with some chronospheres and
    // somehow manage to test that resources work out???
    // maybe we can just do the reserves step?

    // -------- (Inverse) Unlimited Diminishing Returns --------
    const oldUDR = function (value, stripe) {
      return (Math.sqrt(1 + (8 * value) / stripe) - 1) / 2;
    };
    const oldIUDR = function (value, stripe) {
      return (value * (value + 1) * stripe) / 2;
    };

    const udrVector = [0, 10, 100, 1e9, 1e100, 1e307, Infinity];
    const stripe = 75;
    for (const tv of udrVector) {
      expect(game.getUnlimitedDR(tv, stripe)).toBe(oldUDR(tv, stripe));
      expect(game.getInverseUnlimitedDR(tv, stripe)).toBe(oldIUDR(tv, stripe));
    }
    const nearlyInfinity = [5e307, 1e308, 1.7e308];
    for (const tv of nearlyInfinity) {
      expect(game.getUnlimitedDR(tv, stripe)).toBeLessThan(
        Math.sqrt(Number.MAX_VALUE),
      );
      expect(game.getUnlimitedDR(tv, stripe)).toBeGreaterThan(Math.sqrt(1e150));
    }
    const halfInfinity = [1e150, 5e151, 7e152, 2e153];
    for (const tv of halfInfinity) {
      expect(game.getInverseUnlimitedDR(tv, stripe)).toBeLessThan(
        Number.MAX_VALUE,
      );
      expect(game.getInverseUnlimitedDR(tv, stripe)).toBeGreaterThan(1e300);
    }

    // -------- buyBcoin / sellBcoin --------
    const _reserves = new classes.ReservesManager(game);
    const price = game.calendar.getCryptoPrice();
    const chronoVector = [
      [2e6 / price, 2e6, 2e6 * price],
      [4e12 / price, 4e12, 4e12 * price],
      [7e153 / price, 7e153, 7e153 * price],
      [1e308 / price, 1e308, Number.MAX_VALUE],
    ];
    game.workshop.unlock("fluxCondensator");
    for (const [low, tv, high] of chronoVector) {
      game.resPool.get("relic").value = tv;
      game.resPool.get("blackcoin").value = 0;
      game.diplomacy.buyBcoin();
      expect(game.resPool.get("blackcoin").value).toBe(low);
      game.diplomacy.sellBcoin();
      expect(game.resPool.get("relic").value).toBe(low * price);

      game.resPool.get("relic").value = 0;
      game.resPool.get("blackcoin").value = tv;
      game.diplomacy.sellBcoin();
      expect(game.resPool.get("relic").value).toBe(high);
      game.diplomacy.buyBcoin();
      expect(game.resPool.get("blackcoin").value).toBe(high / price);
    }

    // -------- faith, worship, and epiphany --------
    const faithVector = [
      [777, 777 * 2],
      [1e21, 1e21 * 2],
      [1e300, 1e300 * 2],
      [1e308, Number.MAX_VALUE],
    ];
    expect(game.religion.getApocryphaBonus()).toBe(0); // sanity checking
    for (const [f, w] of faithVector) {
      game.resPool.get("faith").value = f;
      game.religion.praise();
      game.resPool.get("faith").value = f;
      game.religion.praise();
      expect(game.religion.faith).toBe(w); // game.religion.faith is "worship"
    }
    const epiphanyVector = [
      [777, 1e9, 777 * 1e3],
      [1e21, 1e12, 1e21 * 1e6],
      [1e200, 1e100, 1e200 * 1e94],
      [1e300, 1e15, Number.MAX_VALUE],
      [1e306, 1e9, Number.MAX_VALUE],
    ];
    expect(game.religion.faithRatio).toBe(0); // epiphany, sanity checking
    expect(game.religion.transcendenceTier).toBe(0); // sanity checking
    for (const [w, bonus, e] of epiphanyVector) {
      game.religion.faith = w;
      game.religion.resetFaith(bonus, false);
      expect(game.religion.faithRatio).toBe(e); // game.religion.faithRatio is "epiphany"
      game.religion.faithRatio = 0; // clean up for next loop
    }

    // -------- basic resources code --------
    const resourceVector = [
      ["catnip", 1000, 2000, false, 3000],
      ["catnip", 2000, 4000, false, 5000], // initial cap
      ["catnip", 1e308, 4000, false, 1e308],
      ["catnip", 2000, 1e308, false, 5000],
      ["catnip", 1e308, 1e308, false, 1e308],
      ["catnip", Infinity, 4000, false, Number.MAX_VALUE],
      ["catnip", 2000, Infinity, false, 5000],
      ["catnip", 2000, Infinity, true, Number.MAX_VALUE],
      ["catnip", 1e308, 1e308, true, Number.MAX_VALUE],

      ["beam", 1000, 2000, false, 3000],
      ["beam", 2000, 4000, false, 6000],
      ["beam", 1e308, 4000, false, 1e308], // rounding
      ["beam", 2000, 1e308, false, 1e308],
      ["beam", 1e308, 1e308, false, Number.MAX_VALUE],
      ["beam", Infinity, 4000, false, Number.MAX_VALUE],
      ["beam", 2000, Infinity, false, Number.MAX_VALUE],
      ["beam", 2000, Infinity, true, Number.MAX_VALUE],
      ["beam", 1e308, 1e308, true, Number.MAX_VALUE],
    ];
    game.updateCaches(); // update resource limits: effectBase -> catnipMax
    expect(game.getEffect("catnipMax")).toBe(5000);
    game.resPool.update(); // update resource limits: catnipMax -> catnip.maxValue
    expect(game.resPool.get("catnip").maxValue).toBe(5000);
    for (const [resName, before, add, noLimit, after] of resourceVector) {
      const res = game.resPool.get(resName);
      res.value = before;
      expect(res.value).toBe(before);
      game.resPool.addRes(res, add, true, noLimit);
      expect(res.value).toBe(after);
      res.value = 0; // clear for future
    }

    // -------- storage limits --------
    const priceVector = [
      [[{ name: "catnip", val: 4000 }], false],
      [[{ name: "catnip", val: 6000 }], true],
      [[{ name: "catnip", val: Infinity }], true],
      [[{ name: "beam", val: 6000 }], false],
      [[{ name: "beam", val: 1e308 }], false],
      [[{ name: "beam", val: Number.MAX_VALUE }], false],
      [[{ name: "beam", val: Infinity }], true],
    ];
    for (const [price, limited] of priceVector) {
      expect(game.resPool.isStorageLimited(price)).toBe(limited);
    }

    // We perhaps should test the changes to game.resPool.update(), but that
    // code shouldn't actually do anything, because it's not possible to get
    // resource limits up past P, even with endgame tech.
  });

  test("Test NR calls", () => {
    game.heartbeat();
    expect(newrelic.addPageAction).toHaveBeenCalledWith(
      "heartbeat",
      expect.any(Object),
    );
    expect(newrelic.addPageAction).toHaveBeenCalledTimes(1);

    jest.clearAllMocks();
    game.opts.disableTelemetry = true;
    game.heartbeat();
    expect(newrelic.addPageAction).toHaveBeenCalledTimes(0);
  });

  //--------------------------------
  //      Save/load regression
  //--------------------------------
  // Guards the save-format boundary: any refactor of LZString handling,
  // save() serialization, or manager save/load symmetry breaks these first.
  // Load paths collapse falsy values to numeric zero (e.g. time.js `|| 0`),
  // so a `false` pre-save becomes `0` after a load cycle. To compare the two
  // sides symmetrically we drop ALL falsy values from both, and strip transient
  // metadata (clock timestamps, telemetry/server infra) that is legitimately
  // rewritten on every save. This still catches real drift: a field that is
  // truthy on one side and falsy on the other, or a structural change, fails.
  function coerce(v) {
    if (Array.isArray(v)) {
      return v.map(coerce);
    }
    if (v && typeof v === "object") {
      const out = {};
      for (const k in v) {
        if (k === "timestamp") {
          continue; // Date.now() written at save time — not state
        }
        const val = v[k];
        if (val) {
          out[k] = coerce(val);
        }
      }
      return out;
    }
    return v;
  }

  function normalizeSave(saveData) {
    // telemetry/server subtrees carry transient infra state (guids, motd)
    const copy = coerce(JSON.parse(JSON.stringify(saveData)));
    delete copy.telemetry;
    delete copy.server;
    return copy;
  }

  test("save/load round-trip: LZString compress/decompress is lossless", () => {
    const snapshot = normalizeSave(game.save());

    const restoredU16 = JSON.parse(
      game.decompressLZData(
        game.compressLZData(JSON.stringify(snapshot), true),
      ),
    );
    expect(restoredU16).toEqual(snapshot);

    const restoredB64 = JSON.parse(
      game.decompressLZData(
        game.compressLZData(JSON.stringify(snapshot), false),
      ),
    );
    expect(restoredB64).toEqual(snapshot);
  });

  test("save/load round-trip: reloading a settled save is idempotent", () => {
    // Golden invariant: given a settled state (here a real save fixture),
    // save() -> resetState() -> load() -> save() must reproduce the same
    // serialized state. This guards every save-serialization or manager
    // save/load symmetry change. load() calls resetState() internally, so
    // saving then loading again gives us the clean round-trip.
    LCstorage["com.nuclearunicorn.kittengame.savedata"] = hoglasave;

    expect(game.load()).toBe(true);

    const snapshot = normalizeSave(game.save());

    // Wipe and reload from the just-written save, then save again.
    game.resetState();
    expect(game.load()).toBe(true);

    expect(normalizeSave(game.save())).toEqual(snapshot);
  });

  //--------------------------------
  //      Map test
  //--------------------------------
  test("Explored biomes should update effects", () => {
    const plainsBiome = game.village.getBiome("plains");
    plainsBiome.val = 1;
    plainsBiome.on = 1;
    game.updateCaches();
    //expect(game.globalEffectsCached["catnipRatio"]).toBe(0.01);
    expect(game.getEffect("catnipRatio")).toBe(0.01);

    //buildings effects and biomes should compound and not interfeer with each other

    const forestBiome = game.village.getBiome("forest");
    forestBiome.val = 10;
    forestBiome.on = 10;
    build("lumberMill", 10);
    game.updateCaches();

    //expect(game.getEffect("woodRatio")).toBe(0.1);
  });

  test("Explored biome should produce rewards", () => {
    const fuzzBuffer = 0.95;
    const plainsBiome = game.village.getBiome("plains");
    plainsBiome.val = 1;

    //check that obtained random reward is within base value +- width
    const rewardSpec = plainsBiome.rewards[0];

    {
      const rewards = game.village.map.getBiomeRewards(plainsBiome);
      const amt = rewards["catnip"];

      /*
        _fuzzGainedAmount(width) is flaky and somethimes provides values outsie of [-width/2, width/2];
        This causes tests to be failing with edge cases like

        Expected: >= 181.4943400895315
        Received:    180.17599538566006

        We will adjust our gaps by 5% to keep sanity check in place
    */
      expect(amt).toBeGreaterThanOrEqual(
        rewardSpec.value * (1 - rewardSpec.width) * fuzzBuffer,
      );
      expect(amt).toBeLessThanOrEqual(
        rewardSpec.value * (1 + rewardSpec.width) * fuzzBuffer,
      );
    }

    plainsBiome.val = 2;
    const multiplier = Math.pow(plainsBiome.val, rewardSpec.multiplier | 1.2);

    {
      const rewards = game.village.map.getBiomeRewards(plainsBiome);
      const amt = rewards["catnip"];
      expect(amt).toBeGreaterThanOrEqual(
        rewardSpec.value * (1 - rewardSpec.width) * multiplier * fuzzBuffer,
      );
      expect(amt).toBeLessThanOrEqual(
        rewardSpec.value * (1 + rewardSpec.width) * multiplier * fuzzBuffer,
      );
    }
  });

  //--------------------------------
  //      Queue
  //--------------------------------

  test("Queue should correctly add and remove items", () => {
    const queue = game.time.queue;
    let isRemoved;

    queue.update();
    expect(queue.cap).toBe(3);

    //simple add and remove operations should work and keep queue clear
    queue.addToQueue("field", "buildings", "N/A");
    expect(queue.queueItems.length).toBe(1);
    expect(queue.queueLength()).toBe(1);

    isRemoved = queue.remove(0, 1);
    expect(queue.queueItems.length).toBe(0);
    expect(queue.queueLength()).toBe(0);
    expect(isRemoved).toBe(true);

    //invalid removal indexes should not break anything
    isRemoved = queue.remove(1, 1);
    expect(isRemoved).toBe(false);

    //multiple items should stack into one queue entry
    queue.addToQueue("field", "buildings", "N/A");
    queue.addToQueue("field", "buildings", "N/A");
    queue.addToQueue("field", "buildings", "N/A");

    expect(queue.queueItems.length).toBe(1);
    expect(queue.queueLength()).toBe(3);

    //can't build over the cap
    queue.addToQueue("pasture", "buildings", "N/A");
    expect(queue.queueItems.length).toBe(1);

    //ai cores should increase caps
    build("aiCore", 10);
    game.bld.get("aiCore").on = 10;
    queue.update();

    //multiple entires of the same type should be allowed
    expect(queue.cap).toBe(13);
    queue.addToQueue("pasture", "buildings", "N/A");
    queue.addToQueue("field", "buildings", "N/A");
    expect(queue.queueItems.length).toBe(3);

    //sequential removals should decrement queue, and then clean items
    queue.remove(0, 1);
    expect(queue.queueItems.length).toBe(3);
    queue.remove(0, 1);
    expect(queue.queueItems.length).toBe(3);
    queue.remove(0, 1);
    expect(queue.queueItems.length).toBe(2);

    /**
     * queue content: 
      [{ name: 'pasture', type: 'buildings', label: 'N/A' },
      { name: 'field', type: 'buildings', label: 'N/A' } ]
     */

    //test shift key option
    queue.addToQueue(
      "field",
      "buildings",
      "N/A",
      { shiftKey: true } /*all available*/,
    );
    expect(queue.queueLength()).toBe(13);
    expect(queue.queueItems.length).toBe(2);

    //console.error(queue.queueItems);
    expect(queue.queueItems[1].value).toBe(12);
  });

  test("Queue should correctly skip one-time purchases if already bought", () => {
    const queue = game.time.queue;

    //The queue should skip techs that are already researched:
    game.science.get("calendar").researched = true;
    game.resPool.get("science").value = 30; //Enough to purchase the Calendar tech.
    queue.addToQueue("calendar", "tech", "N/A");
    expect(queue.queueLength()).toBe(1);
    queue.update();
    expect(queue.queueLength()).toBe(0);
    expect(game.resPool.get("science").value).toBe(30); //We didn't spend any science because we skipped the item

    //The queue should skip both researched & blocked policies:
    game.science.getPolicy("liberty").researched = true;
    game.science.getPolicy("tradition").blocked = true;
    game.resPool.get("culture").value = 150; //Enough to purchase either policy.
    queue.addToQueue("liberty", "policies", "N/A");
    queue.addToQueue("tradition", "policies", "N/A");
    expect(queue.queueLength()).toBe(2);
    queue.update();
    expect(queue.queueLength()).toBe(1);
    queue.update();
    expect(queue.queueLength()).toBe(0);
    expect(game.resPool.get("culture").value).toBe(150);
  });

  //--------------------------------
  //      Spaceport test
  //--------------------------------

  test("Spaceports should be unlocked correctly and have a custom price logic applied", () => {
    game.science.get("advExogeology").researched = true;
    game.update();

    const controller = new classes.ui.btn.StagingBldBtnController(game);
    const model = controller.fetchModel({
      key: "warehouse",
      building: "warehouse",
    });
    controller.deltagrade(model, 1);
    expect(game.bld.get("warehouse").stage).toBe(1);
    expect(
      get("warehouse").prices.find((price) => price.name == "starchart").val,
    ).toBe(100000);

    //do not check prices
    game.devMode = true;
    build("warehouse", 10);
    expect(game.bld.get("warehouse").val).toBe(10);

    game.update();
    expect(
      Math.round(
        get("warehouse").prices.find((price) => price.name == "titanium").val,
      ),
    ).toBe(40456);
    //starchart price should skyroket due to the custom price ratio
    expect(
      Math.round(
        get("warehouse").prices.find((price) => price.name == "starchart").val,
      ),
    ).toBe(8134223);
  });

  //--------------------------------
  //      buyItem internals
  //--------------------------------
  test("buyItem internals should work properly for Resource Retrieval", () => {
    const controller = new classes.ui.time.ChronoforgeBtnController(game);
    const model = controller.fetchModel({ id: "ressourceRetrieval" });

    //Before we get started, this test assumes certain things about Resource Retrievals:
    //We assume there is a limit of 100.
    //We assume the first one costs 1000 time crystals (TCs).
    //We assume the price ratio is 1.3.
    //Resource Retrievals should be representative of most buildings in the game, plus it has the unique limitBuild feature.

    {
      //Try buying an item, but we have 0 TCs so it should fail:
      controller.updateEnabled(model);
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(model.metadata.on).toBe(0);
      expect(model.metadata.val).toBe(0);
      expect(itemBought).toBe(false);
      expect(reason).toBe("cannot-afford");
    }

    {
      //Enter dev mode:
      game.devMode = true;
      controller.updateEnabled(model);
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(model.metadata.on).toBe(1);
      expect(model.metadata.val).toBe(1);
      expect(itemBought).toBe(true);
      expect(reason).toBe("dev-mode");
    }

    {
      //Now exit dev mode & try to buy the next building legitimately.
      game.devMode = false;
      game.resPool.get("timeCrystal").value = 1350; //Enough for 1, with some spare change
      controller.updateEnabled(model); //After we gain the resources, there'd usually be a UI update that calls this
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(game.resPool.get("timeCrystal").value).toBe(50);
      expect(model.metadata.on).toBe(2);
      expect(model.metadata.val).toBe(2);
      expect(itemBought).toBe(true);
      expect(reason).toBe("paid-for");
    }

    {
      //Test that holding the CTRL key builds batchSize of the item.
      //Along the way, we'll test that the price updated properly.
      game.opts.batchSize = 6;
      game.resPool.get("timeCrystal").value = 100000; //Way more than needed
      controller.updateEnabled(model);
      const { itemBought, reason } = controller.buyItem(model, {
        ctrlKey: true,
        shiftKey: false,
      });
      expect(game.resPool.get("timeCrystal").value).toBeCloseTo(78442.3093, 4);
      expect(model.metadata.on).toBe(8);
      expect(model.metadata.val).toBe(8);
      expect(itemBought).toBe(true);
      expect(reason).toBe("paid-for");
    }

    {
      //Test that holding the SHIFT key builds as many of the item as you can afford & overrides CTRL key.
      game.opts.noConfirm = true;
      game.resPool.get("timeCrystal").value = 1000000; //Enough to go from 8 to 21 buildings.
      controller.updateEnabled(model);
      const { itemBought, reason } = controller.buyItem(model, {
        ctrlKey: true,
        shiftKey: true,
      });
      expect(model.metadata.on).toBe(21);
      expect(model.metadata.val).toBe(21);
      expect(game.resPool.get("timeCrystal").value).toBeCloseTo(203642.5938, 4);
      expect(itemBought).toBe(true);
      expect(reason).toBe("paid-for");
    }

    {
      //Test that we get the same result no matter the event parameters if we can't afford any.
      //We'll test each combination of 2 Boolean parameters for a total of 2^2 = 4 combinations
      controller.updateEnabled(model);

      const { itemBought, reason } = controller.buyItem(model, {
        ctrlKey: true,
        shiftKey: true,
      }); //11
      expect(itemBought).toBe(false);
      expect(reason).toBe("cannot-afford");
    }

    {
      controller.updateEnabled(model);

      const { itemBought, reason } = controller.buyItem(model, {
        ctrlKey: false,
        shiftKey: true,
      }); //01
      expect(itemBought).toBe(false);
      expect(reason).toBe("cannot-afford");
    }

    {
      controller.updateEnabled(model);

      const { itemBought, reason } = controller.buyItem(model, {
        ctrlKey: true,
        shiftKey: false,
      }); //10
      expect(itemBought).toBe(false);
      expect(reason).toBe("cannot-afford");
    }

    {
      controller.updateEnabled(model);

      const { itemBought, reason } = controller.buyItem(model, {
        ctrlKey: false,
        shiftKey: false,
      }); //00
      expect(itemBought).toBe(false);
      expect(reason).toBe("cannot-afford");
    }

    //Double-check that nothing was built in any of those 4 tests:
    expect(model.metadata.on).toBe(21);
    expect(model.metadata.val).toBe(21);

    {
      //Test that if we have unlimited resources, we only build up to the limit.
      game.resPool.get("timeCrystal").value = Infinity;
      controller.updateEnabled(model);
      const { itemBought, reason } = controller.buyItem(model, {
        ctrlKey: false,
        shiftKey: true,
      });
      expect(model.metadata.on).toBe(100);
      expect(model.metadata.val).toBe(100);
      expect(itemBought).toBe(true);
      expect(reason).toBe("paid-for");
    }

    {
      //Test that we can't buy any more even if we have unlimited resources.
      controller.updateEnabled(model);
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(model.metadata.on).toBe(100);
      expect(model.metadata.val).toBe(100);
      expect(itemBought).toBe(false);
      expect(reason).toBe("already-bought");
    }
  });

  test("buyItem internals should work properly for Calendar", () => {
    const controller = new com.nuclearunicorn.game.ui.TechButtonController(
      game,
    );
    const model = controller.fetchModel({ id: "calendar" });

    //Before we get started, this test assumes certain things about Calendar:
    //We assume it costs 30 science.
    //Calendar should be representative of most techs & upgrades in the game.

    {
      //Try buying an item, but we have 0 science so it should fail:
      controller.updateEnabled(model);
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(model.metadata.researched).toBe(false);
      expect(itemBought).toBe(false);
      expect(reason).toBe("cannot-afford");
    }

    {
      //Give ourselves plenty of science & try again; this time it should succeed:
      game.resPool.get("science").value = 100;
      controller.updateEnabled(model);
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(model.metadata.researched).toBe(true);
      expect(itemBought).toBe(true);
      expect(reason).toBe("paid-for");
    }
    expect(game.resPool.get("science").value).toBe(70);

    {
      //Try again; this time it should fail because already bought:
      controller.updateEnabled(model);
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(model.metadata.researched).toBe(true);
      expect(itemBought).toBe(false);
      expect(reason).toBe("already-bought");
    }
    expect(game.resPool.get("science").value).toBe(70);
  });

  test("buyItem internals should work properly for Liberty & Tradition", () => {
    const controller = new classes.ui.PolicyBtnController(game);
    let model = controller.fetchModel({ id: "liberty" });

    //Before we get started, this test assumes certain things about Liberty:
    //We assume it costs 150 culture.
    //Liberty should be representative of most policies in the game.
    //Some policies have special conditions under which they're blocked; I won't test those here.

    game.opts.noConfirm = true;

    {
      //Try buying an item, but we have 0 culture so it should fail:
      controller.updateEnabled(model);
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(model.metadata.researched).toBe(false);
      expect(itemBought).toBe(false);
      expect(reason).toBe("cannot-afford");
    }

    {
      //Give ourselves plenty of culture & try again; this time it should succeed:
      game.resPool.get("culture").value = 500;
      controller.updateEnabled(model);
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(model.metadata.researched).toBe(true);
      expect(itemBought).toBe(true);
      expect(reason).toBe("paid-for");
    }
    expect(game.resPool.get("culture").value).toBe(350);

    {
      //Try again; this time it should fail because already bought:
      controller.updateEnabled(model);
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(model.metadata.researched).toBe(true);
      expect(itemBought).toBe(false);
      expect(reason).toBe("already-bought");
    }
    expect(game.resPool.get("culture").value).toBe(350);

    {
      //Now test that Tradition is correctly blocked.
      model = controller.fetchModel({ id: "tradition" });
      expect(model.metadata.blocked).toBe(true);
      controller.updateEnabled(model);
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(model.metadata.researched).toBe(false);
      expect(itemBought).toBe(false);
      expect(reason).toBe("blocked");
    }
    expect(game.resPool.get("culture").value).toBe(350);
  });

  test("buyItem internals should work properly for Fix Cryochamber", () => {
    const controller = new classes.ui.time.FixCryochamberBtnController(game);
    const model = controller.fetchModel({});

    const cryochambers = game.time.getVSU("cryochambers");
    const usedCryochambers = game.time.getVSU("usedCryochambers");

    {
      //Fixing a Cryochamber should fail when we don't have any Used Cryochambers.
      controller.updateEnabled(model);
      controller.updateVisible(model);
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(itemBought).toBe(false);
      expect(reason).toBe("already-bought");
      expect(cryochambers.val).toBe(0);
      expect(usedCryochambers.val).toBe(0);
    }

    usedCryochambers.val = 5;
    usedCryochambers.on = 5;

    {
      //Fixing a Cryochamber should fail when it's not unlocked yet.
      controller.updateEnabled(model);
      controller.updateVisible(model);
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(itemBought).toBe(false);
      expect(reason).toBe("not-unlocked");
      expect(cryochambers.val).toBe(0);
      expect(usedCryochambers.val).toBe(5);
    }

    game.workshop.get("chronoforge").researched = true;

    {
      //Fixing a Cryochamber should fail when we can't afford it.
      controller.updateEnabled(model);
      controller.updateVisible(model);
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(itemBought).toBe(false);
      expect(reason).toBe("cannot-afford");
      expect(cryochambers.val).toBe(0);
      expect(usedCryochambers.val).toBe(5);
    }

    for (const res of usedCryochambers.fixPrices) {
      game.resPool.addResEvent(
        res.name,
        res.val + 1 /*Give us a little extra to check the price is correct*/,
      );
    }

    {
      //Fixing a Cryochamber should succeed this time.
      controller.updateEnabled(model);
      controller.updateVisible(model);
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(itemBought).toBe(true);
      expect(reason).toBe("paid-for");
      expect(cryochambers.val).toBe(1);
      expect(usedCryochambers.val).toBe(4);
    }

    //Now check that it should have cost us the correct amount of resources:
    for (const res of usedCryochambers.fixPrices) {
      expect(game.resPool.get(res.name).value).toBe(1);
    }
  });

  test("buyItem internals should work properly for crafting steel", () => {
    const controller = new com.nuclearunicorn.game.ui.CraftButtonController(
      game,
    );
    const model = controller.fetchModel({ craft: "steel" });
    let _wasItemBought = null;
    let _callbackResult = null;
    const _callbackFunction = function (success, extendedInfo) {
      _wasItemBought = success;
      _callbackResult = extendedInfo;
    };

    //Before we get started, this test assumes certain things about crafting steel:
    //We assume it costs 100 iron, 100 coal per craft.

    //We should start out with no resources:
    expect(game.resPool.get("steel").value).toBe(0);
    expect(game.resPool.get("iron").value).toBe(0);
    expect(game.resPool.get("coal").value).toBe(0);

    {
      //Crafting should fail when we can't afford it:
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(itemBought).toBe(false);
      expect(game.resPool.get("steel").value).toBe(0);
      expect(itemBought).toBe(false);
      expect(reason).toBe("cannot-afford");
    }

    {
      //Crafting should succeed when we can afford it:
      game.resPool.addResEvent("iron", 199);
      game.resPool.addResEvent("coal", 199);
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(game.resPool.get("steel").value).toBe(1);
      expect(itemBought).toBe(true);
      expect(reason).toBe("paid-for");
    }

    {
      //Crafting should fail again because we consumed resources & don't have enough anymore:
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(game.resPool.get("steel").value).toBe(1);
      expect(game.resPool.get("iron").value).toBe(99);
      expect(game.resPool.get("coal").value).toBe(99);
      expect(itemBought).toBe(false);
      expect(reason).toBe("cannot-afford");
    }
  });

  test("buyItem internals should work properly for shattering time crystals", () => {
    const controller = new classes.ui.time.ShatterTCBtnController(game);
    const model = controller.fetchModel({
      prices: [{ name: "timeCrystal", val: 1 }],
    });

    //For shattering TCs, we'll watch what happens with the calendar year:
    expect(game.calendar.year).toBe(0);

    {
      //Shattering should fail when we can't afford it:
      controller.updateEnabled(model);
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(game.calendar.year).toBe(0);
      expect(itemBought).toBe(false);
      expect(reason).toBe("cannot-afford");
    }

    game.resPool.addResEvent("timeCrystal", 3);

    {
      //Shattering should succeed when we can afford it:
      controller.updateEnabled(model);
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(game.calendar.year).toBe(1);
      expect(itemBought).toBe(true);
      expect(reason).toBe("paid-for");
    }

    //Shattering should have cost us the correct amount of time crystals.
    expect(game.resPool.get("timeCrystal").value).toBe(2);
  });

  test("buyItem internals should work properly for items with no cost", () => {
    let handlerResult = null;
    const handlerFunction = function (model) {
      handlerResult = model.name;
    };
    let controller = new com.nuclearunicorn.game.ui.ButtonModernController(
      game,
    );
    let model = controller.fetchModel({
      name: "A",
      prices: [],
      handler: handlerFunction,
    });

    //If we force-disable the model, we shouldn't be able to buy it:
    model.enabled = false;

    {
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(itemBought).toBe(false);
      expect(reason).toBe("not-enabled");
      expect(handlerResult).toBe(null); //Proof that the handler wasn't called
    }

    //Buying a free item should be free & call the handler:
    model.enabled = true;

    {
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(itemBought).toBe(true);
      expect(reason).toBe("item-is-free");
      expect(handlerResult).toBe(
        '<div class="label"><span class="label-content">A</span></div>',
      );
    }

    controller = new classes.game.ui.GatherCatnipButtonController(game);
    model = controller.fetchModel({}); //We don't really need any properties in the model for this one

    //Gathering catnip should be free & always succeed:
    expect(game.resPool.get("catnip").value).toBe(0);

    {
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(itemBought).toBe(true);
      expect(reason).toBe("item-is-free");
      expect(game.resPool.get("catnip").value).toBe(1);
    }

    controller = new classes.ui.ChallengeBtnController(game);
    model = controller.fetchModel({ id: "pacifism" });

    //Toggle pending challenge should be free & always succeed:
    {
      expect(model.metadata.pending).toBe(false);
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(itemBought).toBe(true);
      expect(reason).toBe("item-is-free");
      expect(model.metadata.pending).toBe(true);
    }
    {
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(itemBought).toBe(true);
      expect(reason).toBe("item-is-free");
      expect(model.metadata.pending).toBe(false);
    }
  });

  test("gathering catnip should activate cheat mode after 2500 rapid clicks in iron will-less games", () => {
    const controller = new classes.game.ui.GatherCatnipButtonController(game);
    const model = controller.fetchModel({});
    jest.useFakeTimers();

    try {
      // Cheat mode requires iron will to be OFF, but a fresh GamePage starts
      // in iron will:
      game.ironWill = false;
      game.cheatMode = false;

      // Few clicks: no cheat mode, and the reset timer is armed:
      controller.buyItem(model, null);
      expect(game.gatherClicks).toBe(1);
      expect(game.cheatMode).toBe(false);

      jest.advanceTimersByTime(2500);
      // The timer reset the click counter:
      expect(game.gatherClicks).toBe(0);

      // Rapid-fire up to the 2500 threshold without letting the timer fire:
      for (let i = 0; i < 2499; i++) {
        controller.buyItem(model, null);
      }
      expect(game.gatherClicks).toBe(2499);
      expect(game.cheatMode).toBe(false);

      // The 2500th click crosses the threshold & enables cheat mode:
      controller.buyItem(model, null);
      expect(game.cheatMode).toBe(true);
      expect(game.gatherClicks).toBe(0);
    } finally {
      jest.useRealTimers();
    }
  });

  test("gathering catnip should never activate cheat mode in iron will games", () => {
    const controller = new classes.game.ui.GatherCatnipButtonController(game);
    const model = controller.fetchModel({});
    jest.useFakeTimers();

    try {
      game.ironWill = true;
      game.cheatMode = false;

      for (let i = 0; i < 2501; i++) {
        controller.buyItem(model, null);
      }

      expect(game.cheatMode).toBe(false);
      // Never reset by the cheat branch:
      expect(game.gatherClicks).toBe(2501);
    } finally {
      game.ironWill = false;
      jest.useRealTimers();
    }
  });

  test("buyItem internals should work properly for Renaissance", () => {
    const controller = new classes.ui.PrestigeBtnController(game);
    const model = controller.fetchModel({ id: "renaissance" });

    expect(game.prestige.getPerk("renaissance").researched).toBe(false);

    //Buying should FAIL if we don't have Metaphysics researched.
    controller.updateEnabled(model);
    {
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(itemBought).toBe(false);
      expect(reason).toBe("not-unlocked");
      expect(game.prestige.getPerk("renaissance").researched).toBe(false);
    }

    game.science.get("metaphysics").researched = true;

    //Buying should still fail because we don't have paragon points...
    controller.updateEnabled(model);

    {
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(itemBought).toBe(false);
      expect(reason).toBe("cannot-afford");
      expect(game.prestige.getPerk("renaissance").researched).toBe(false);
    }

    game.resPool.addResEvent("paragon", 100000);

    //Now, buying should succeed...
    controller.updateEnabled(model);
    {
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(itemBought).toBe(true);
      expect(reason).toBe("paid-for");
      expect(game.prestige.getPerk("renaissance").researched).toBe(true);
    }

    {
      //Buying should fail again, since it's a one-time purchase
      controller.updateEnabled(model);
      const { itemBought, reason } = controller.buyItem(model, null);
      expect(itemBought).toBe(false);
      expect(reason).toBe("already-bought");
    }
  });

  test("Refine Catnip ×100 should fail if there isn't enough catnip", () => {
    const controller = new classes.game.ui.RefineCatnipButtonController(game);
    const model = controller.fetchModel({
      prices: [{ name: "catnip", val: 100 }],
    });

    //If we have 0 resources, nothing should happen!
    expect(game.resPool.get("catnip").value).toBe(0);
    expect(game.resPool.get("wood").value).toBe(0);
    controller.handleX100Click(model);
    expect(game.resPool.get("catnip").value).toBe(0);
    expect(game.resPool.get("wood").value).toBe(0);

    //If we have plenty of resources, it should work!
    game.resPool.addResEvent("catnip", 19999); //Enough for 1 craft, not enough for 2.
    expect(game.resPool.get("catnip").value).toBe(19999);
    expect(game.resPool.get("wood").value).toBe(0);
    controller.handleX100Click(model);
    expect(game.resPool.get("catnip").value).toBe(9999); //Should have consumed 10k catnip
    expect(game.resPool.get("wood").value).toBe(100); //No craft bonuses currently active

    //If we have some but not quite enough resources, nothing should happen!
    controller.handleX100Click(model);
    expect(game.resPool.get("catnip").value).toBe(9999);
    expect(game.resPool.get("wood").value).toBe(100);

    //Adding 1 catnip should make the craft work this time
    game.resPool.addResEvent("catnip", 1);
    expect(game.resPool.get("catnip").value).toBe(10000);
    expect(game.resPool.get("wood").value).toBe(100);
    controller.handleX100Click(model);
    expect(game.resPool.get("catnip").value).toBe(0); //Should have consumed 10k catnip
    expect(game.resPool.get("wood").value).toBe(200); //Crafted 100 more wood
  });

  test("Refine Catnip x100 link should delegate to handleX100Click", () => {
    const controller = new classes.game.ui.RefineCatnipButtonController(game);
    game.resPool.get("catnip").value = 10000;
    const model = controller.fetchModel({
      prices: [{ name: "catnip", val: 100 }],
    });

    // The link is only offered when the player can afford 100 crafts:
    expect(model.x100Link.visible).toBe(true);

    // Invoking the link's handler should run the same x100 flow:
    model.x100Link.handler(model);
    expect(game.resPool.get("catnip").value).toBe(0); // 100 x 100 catnip spent
    expect(game.resPool.get("wood").value).toBe(100); // 100 wood crafted
  });

  test("Metaphysics upgrade unlock tree must be sensible", () => {
    //============
    //If an upgrade is unlocked by another upgrade, it should NOT be unlocked by default.
    //============
    const perksMap = {}; //Map.  Key is name of upgrade, value is whether it's unlocked by default.
    for (const perk of game.prestige.perks) {
      perksMap[perk.name] = Boolean(perk.defaultUnlocked);
    }
    //Now that we have a lookup table to know if an upgrade is unlocked by default, let's see which upgrades unlock each other:
    for (const perk of game.prestige.perks) {
      if (perk.unlocks && perk.unlocks.perks) {
        for (const unlock of perk.unlocks.perks) {
          //We are looping through which upgrades are unlocked by perk
          //If they're unlocked by something, then they should have a falsy defaultUnlocked!
          if (perksMap[unlock] !== false) {
            //Seeing something like "Expected: false; Received: true" is unhelpful for the dev, so output a custom error message:
            console.error(
              perk.name +
                " unlocks " +
                unlock +
                ", which is pointless since " +
                unlock +
                " is unlocked by default anyways.",
            );
          }
          expect(perksMap[unlock]).toBe(false);
        }
      }
    }
  });

  test("Toggling hodl mode must liquidate b-coin at the pre-switch price", () => {
    const hodl = game.settings.getSetting("hodl");
    game.calendar.cryptoPrice = 1000; //legacy simulated price
    game.server.bcoinPrice = 63918; //real-world price

    //Start out in legacy mode & buy a stash at the cheap simulated price
    game.settings.set(hodl, false);
    game.resPool.get("relic").value = 1e6;
    game.resPool.get("blackcoin").value = 0;
    game.diplomacy.buyBcoin();
    expect(game.resPool.get("blackcoin").value).toBe(1000);
    expect(game.resPool.get("relic").value).toBe(0);

    //Flipping to hodl cashes out at the old price, otherwise it'd be 1000 x 63918 relics for free
    game.settings.set(hodl, true);
    expect(game.opts.hodl).toBe(true);
    expect(game.resPool.get("blackcoin").value).toBe(0);
    expect(game.resPool.get("relic").value).toBe(1e6);

    //...and the same holds switching back, so neither direction is arbitrage
    game.diplomacy.buyBcoin();
    expect(game.resPool.get("blackcoin").value).toBe(1e6 / 63918);
    game.settings.set(hodl, false);
    expect(game.opts.hodl).toBe(false);
    expect(game.resPool.get("blackcoin").value).toBe(0);
    expect(game.resPool.get("relic").value).toBe(1e6);
  });

  test("save/load: old-version saves migrate through the saveVersion ladder", () => {
    // A v1-shaped save (no saveVersion) must load and migrate to the current
    // version without crashing — the migrateSave() ladder's job. load() parses
    // its own object from storage, so the observable guarantee is: the ladder
    // runs end-to-end and the save loads (game state takes effect).
    const hoglasave = require("../res/save.js");
    const parsed = JSON.parse(game.decompressLZData(hoglasave));
    delete parsed.saveVersion; // pretend it's a pre-versioning save
    LCstorage["com.nuclearunicorn.kittengame.savedata"] =
      JSON.stringify(parsed);

    expect(game.load()).toBe(true);
    // the save actually loaded: catnip resource value matches the fixture
    expect(game.resPool.get("catnip").value).toBeGreaterThan(0);
  });

  test("save/load: corrupt save data recovers gracefully (no silent reset)", () => {
    // Garbage that isn't valid JSON must fail cleanly: load() returns false,
    // doesn't throw, and leaves the game in a usable (fresh) state.
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    LCstorage["com.nuclearunicorn.kittengame.savedata"] = "{not valid json!!";

    expect(() => game.load()).not.toThrow();
    expect(game.load()).toBe(false);
    expect(errorSpy).toHaveBeenCalledWith(
      "Unable to load game data: ",
      expect.any(SyntaxError),
    );
    errorSpy.mockRestore();
  });
});
