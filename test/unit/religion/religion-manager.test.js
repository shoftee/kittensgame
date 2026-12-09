// Unit tests for ReligionManager. Runs the real manager
// against the shared fake game, wiring it in as game.religion exactly like
// the booted game does.
import { createFakeGame } from "@/test/helpers/fake-game";
import { ReligionManager } from "@/src/managers/ReligionManager";

describe("ReligionManager", () => {
  let game;
  let sut;

  beforeEach(() => {
    game = createFakeGame();
    sut = new ReligionManager(game);
    game.religion = sut;
    sut.resetState();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("unlockAll unlocks every upgrade table and pact, then logs", () => {
    sut.unlockAll();

    for (const upgrade of sut.religionUpgrades) {
      expect(upgrade.unlocked).toBe(true);
      expect(upgrade.researched).toBe(true);
    }
    for (const upgrade of sut.zigguratUpgrades) {
      expect(upgrade.unlocked).toBe(true);
    }
    for (const upgrade of sut.transcendenceUpgrades) {
      expect(upgrade.unlocked).toBe(true);
    }
    for (const pact of sut.pactsManager.pacts) {
      expect(pact.unlocked).toBe(true);
    }
    expect(sut.getPact("pactOfCleansing").unlocked).toBe(true);
    expect(sut.getPact("fractured").unlocked).toBe(true);
    expect(sut.faith).toBe(1000000);
    expect(sut.transcendenceTier).toBe(25);
    expect(game.msg).toHaveBeenCalledWith(
      "All religion upgrades are unlocked!",
    );
  });
});
