// Unit tests for classes.managers.PrestigeManager. Runs the real manager
// against the shared fake game, wiring it in as game.prestige exactly like
// the booted game does.
import { classes } from "@/test/helpers/namespaces";
import { createFakeGame } from "@/test/helpers/fake-game";
import { expectRegistered } from "@/test/helpers/dojo";

describe("classes.managers.PrestigeManager", () => {
  let game;
  let sut;

  beforeEach(() => {
    game = createFakeGame();
    sut = new classes.managers.PrestigeManager(game);
    game.prestige = sut;
    sut.resetState();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("is registered under its dotted path", () => {
    expectRegistered("classes.managers.PrestigeManager");
  });

  test("constructor stores the game reference and registers the research meta", () => {
    const freshGame = createFakeGame();
    const manager = new classes.managers.PrestigeManager(freshGame);

    expect(manager.game).toBe(freshGame);
    expect(manager.meta.length).toBe(1);
    expect(typeof manager.meta[0].provider.getEffect).toBe("function");
  });

  test("the research provider reads researched perks' effects", () => {
    const provider = sut.meta[0].provider;
    const perk = sut.getPerk("engeneering");

    perk.researched = true;
    expect(provider.getEffect(perk, "priceRatio")).toBeCloseTo(-0.01);

    perk.researched = false;
    expect(provider.getEffect(perk, "priceRatio")).toBe(0);

    const megalomania = sut.getPerk("megalomania");
    megalomania.researched = true;
    expect(provider.getEffect(megalomania, "priceRatio")).toBe(0);
  });

  test("resetState resets perks to their default unlock state", () => {
    sut.getPerk("engeneering").unlocked = false;
    sut.getPerk("engeneering").researched = true;
    sut.getPerk("codexVox").unlocked = true;
    sut.getPerk("codexVox").researched = true;
    sut.hideResearched = true;

    sut.resetState();

    expect(sut.getPerk("engeneering").unlocked).toBe(true);
    expect(sut.getPerk("codexVox").unlocked).toBe(false);
    expect(sut.getPerk("unicornmancy").unlocked).toBe(false);
    expect(sut.getPerk("engeneering").researched).toBe(false);
    expect(sut.getPerk("codexVox").researched).toBe(false);
    expect(sut.hideResearched).toBe(false);
  });

  test("save filters perks to the exact saved fields", () => {
    const engeneering = sut.getPerk("engeneering");
    engeneering.researched = true;
    engeneering.unlocked = true;
    sut.hideResearched = true;

    const saveData = {};
    sut.save(saveData);

    expect(saveData.prestige.perks[0]).toEqual({
      name: "engeneering",
      unlocked: true,
      researched: true,
    });
    expect(saveData.prestige.hideResearched).toBe(true);
  });

  test("load returns early without prestige data", () => {
    expect(() => sut.load({})).not.toThrow();
    expect(game.unlock).not.toHaveBeenCalled();
  });

  test("load restores perks and unlocks researched ones", () => {
    const ascoh = sut.getPerk("ascoh");

    sut.load({
      prestige: {
        perks: [
          { name: "engeneering", unlocked: true, researched: true },
          { name: "ascoh", unlocked: false, researched: true },
        ],
        hideResearched: true,
      },
    });

    expect(sut.getPerk("engeneering").researched).toBe(true);
    expect(ascoh.researched).toBe(true);
    expect(game.unlock).toHaveBeenCalledWith(
      sut.getPerk("engeneering").unlocks,
    );
    expect(game.unlock).toHaveBeenCalledWith(undefined);
    expect(sut.hideResearched).toBe(true);
  });

  test("load defaults hideResearched to false", () => {
    sut.hideResearched = true;

    sut.load({
      prestige: {
        perks: [{ name: "engeneering", unlocked: true, researched: false }],
      },
    });

    expect(sut.hideResearched).toBe(false);
  });

  test("update is a no-op", () => {
    expect(() => sut.update()).not.toThrow();
  });

  test("getPerk returns perk metadata by name", () => {
    const perk = sut.getPerk("engeneering");
    expect(perk.name).toBe("engeneering");
  });

  test("getPerk returns undefined for unknown perks", () => {
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    expect(sut.getPerk("nonexistent")).toBeUndefined();
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });

  test("getSpentParagon sums researched perks' paragon costs", () => {
    const engeneering = sut.getPerk("engeneering");
    const goldenRatio = sut.getPerk("goldenRatio");

    try {
      engeneering.researched = true;
      engeneering.paragon = 40;
      goldenRatio.researched = true;
      goldenRatio.paragon = 50;
      sut.getPerk("codexVox").paragon = 25;

      expect(sut.getSpentParagon()).toBe(90);
    } finally {
      delete engeneering.paragon;
      delete goldenRatio.paragon;
      delete sut.getPerk("codexVox").paragon;
    }
  });

  test("getSpentParagon treats perks without a paragon field as free", () => {
    const engeneering = sut.getPerk("engeneering");
    delete engeneering.paragon;
    engeneering.researched = true;

    expect(sut.getSpentParagon()).toBe(0);
  });

  test("getParagonRatio adds the paragonRatio effect to the base 1.0", () => {
    expect(sut.getParagonRatio()).toBe(1);

    game.getEffect.mockReturnValue(0.1);
    expect(sut.getParagonRatio()).toBeCloseTo(1.1);
  });

  test("getBurnedParagonRatio applies the 500 stripe to burned paragon", () => {
    game.getUnlimitedDR = jest.fn((value) => value);
    game.resPool.get = jest.fn((name) =>
      name === "burnedParagon" ? { value: 250 } : { value: 0 },
    );

    expect(sut.getBurnedParagonRatio()).toBe(250);
    expect(game.getUnlimitedDR).toHaveBeenCalledWith(250, 500);
  });

  test("getParagonProductionRatio combines both paragon curves", () => {
    game.resPool.get = jest.fn((name) =>
      name === "paragon"
        ? { value: 100 }
        : name === "burnedParagon"
          ? { value: 50 }
          : { value: 0 },
    );
    game.calendar.darkFutureYears = jest.fn(() => -1);

    const ratio = sut.getParagonProductionRatio();

    expect(game.getLimitedDR).toHaveBeenCalledWith(1, 2);
    expect(game.getLimitedDR).toHaveBeenCalledWith(0.5, 1);
    expect(ratio).toBe(1.5);
  });

  test("getParagonProductionRatio widens the burned curve in a dark future", () => {
    game.resPool.get = jest.fn((name) =>
      name === "paragon"
        ? { value: 100 }
        : name === "burnedParagon"
          ? { value: 50 }
          : { value: 0 },
    );
    game.calendar.darkFutureYears = jest.fn(() => 10);

    sut.getParagonProductionRatio();

    expect(game.getLimitedDR).toHaveBeenCalledWith(0.5, 4);
  });

  test("getParagonStorageRatio scales with paragon and dark-future burned paragon", () => {
    game.resPool.get = jest.fn((name) =>
      name === "paragon"
        ? { value: 100 }
        : name === "burnedParagon"
          ? { value: 200 }
          : { value: 0 },
    );
    game.calendar.darkFutureYears = jest.fn(() => 10);

    expect(sut.getParagonStorageRatio()).toBeCloseTo(0.1 + 0.4);

    game.calendar.darkFutureYears = jest.fn(() => -1);
    expect(sut.getParagonStorageRatio()).toBeCloseTo(0.1 + 0.1);
  });

  test("getResetBonusBreakdown breaks a reset's marginal gains down", () => {
    game.resPool.get = jest.fn((name) =>
      name === "paragon" ? { value: 100 } : { value: 0 },
    );

    expect(sut.getResetBonusBreakdown(500, 10)).toEqual({
      happiness: 0.1,
      storage: 0.5,
      production: 5,
    });
  });

  test("unlockAll unlocks every perk and logs", () => {
    sut.unlockAll();

    for (const perk of sut.perks) {
      expect(perk.unlocked).toBe(true);
    }
    expect(game.msg).toHaveBeenCalledWith("All meta upgrades are unlocked!");
  });

  test("the diplomacy perk handler unlocks relations on purchase", () => {
    game.science.unlockRelations = jest.fn();

    sut.getPerk("diplomacy").handler(game);

    expect(game.science.unlockRelations).toHaveBeenCalled();
  });

  test("the treaties perk calculateEffects rewrites its description", () => {
    const treaties = sut.getPerk("treaties");

    treaties.calculateEffects(treaties, game);

    expect(treaties.description).toBe("$prestige.treaties.desc$[30]");
  });
});
