import { GamePage } from "@/src/game/GamePage";
import { UISystem } from "@/src/game/DesktopUI";
describe("achievements", () => {
  let game;

  beforeEach(() => {
    global.game = global.gamePage = new GamePage();
    game = global.game;
    global.newrelic = {
      addPageAction: jest.fn(),
      addRelease: jest.fn(),
      setCustomAttribute: jest.fn(),
      setErrorHandler: jest.fn(),
    };

    //TODO: use special UI system specifically for unit tests
    game.setUI(new UISystem("gameContainerId"));

    //TODO: this seems to be mandatory to set up some internal props like build.meta.val/on and stuff
    //We need to make it a part of our default initialization
    game.resetState();

    //Some achievement conditions read totalEffectsCached, which is only populated here
    game.calculateAllEffects();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  //--------------------------------
  //        Metadata lookup
  //--------------------------------
  test("get should return achievement metadata by name", () => {
    const ach = game.achievements.get("unicornConspiracy");

    expect(ach).toBeDefined();
    expect(ach.name).toBe("unicornConspiracy");
    expect(typeof ach.condition).toBe("function");
  });

  test("getBadge should return badge metadata by name", () => {
    const badge = game.achievements.getBadge("lotus");

    expect(badge).toBeDefined();
    expect(badge.name).toBe("lotus");
    expect(badge.unlocked).toBeFalsy(); //Nothing should be unlocked in a fresh game
  });

  test("achievements & badges should start out locked in a new game", () => {
    for (const ach of game.achievements.achievements) {
      expect(ach.unlocked).toBeFalsy();
      expect(ach.starUnlocked).toBeFalsy();
    }
    for (const badge of game.achievements.badges) {
      expect(badge.unlocked).toBeFalsy();
    }
    expect(game.achievements.hasUnlocked()).toBe(false);
  });

  //--------------------------------
  //        Unlocking
  //--------------------------------
  test("unlockAchievement should mark it unlocked exactly once & reveal the tab", () => {
    const msgSpy = jest.spyOn(game, "msg");

    expect(game.achievementTab.visible).toBe(false);

    game.achievements.unlockAchievement("unicornConspiracy");
    expect(game.achievements.get("unicornConspiracy").unlocked).toBe(true);
    expect(game.achievementTab.visible).toBe(true); //Unlocking an achievement reveals the hidden tab
    expect(game.achievements.hasUnlocked()).toBe(true);
    expect(msgSpy).toHaveBeenCalledTimes(1);

    //Unlocking again shouldn't spam the message log:
    game.achievements.unlockAchievement("unicornConspiracy");
    expect(msgSpy).toHaveBeenCalledTimes(1);
  });

  test("unlockStarAchievement should award the star without unlocking the base achievement", () => {
    const ach = game.achievements.get("spaceOddity");

    game.achievements.unlockStarAchievement("spaceOddity");
    expect(ach.starUnlocked).toBe(true);
    expect(ach.unlocked).toBeFalsy();

    //And it should be idempotent as well:
    const msgSpy = jest.spyOn(game, "msg");
    game.achievements.unlockStarAchievement("spaceOddity");
    expect(msgSpy).toHaveBeenCalledTimes(0);
  });

  test("unlockBadge should mark the badge & raise the badgesUnlocked flag", () => {
    expect(game.achievements.badgesUnlocked).toBe(false);

    game.achievements.unlockBadge("lotus");

    expect(game.achievements.getBadge("lotus").unlocked).toBe(true);
    expect(game.achievements.badgesUnlocked).toBe(true);
  });

  test("unlockAll should unlock every achievement", () => {
    game.achievements.unlockAll();

    for (const ach of game.achievements.achievements) {
      expect(ach.unlocked).toBe(true);
    }
    expect(game.achievements.hasUnlocked()).toBe(true);
  });

  //--------------------------------
  //     Condition evaluation (update)
  //--------------------------------
  test("update should unlock achievements whose condition becomes true", () => {
    const unicorns = game.resPool.get("unicorns");
    const conspiracy = game.achievements.get("unicornConspiracy");
    const uniception = game.achievements.get("uniception"); //"have at least one tear"

    //With no unicorns, nothing should happen:
    game.achievements.update();
    expect(conspiracy.unlocked).toBeFalsy();
    expect(uniception.unlocked).toBeFalsy();

    //Gain a unicorn -> the achievement should unlock on the next tick:
    unicorns.value = 1;
    game.achievements.update();
    expect(conspiracy.unlocked).toBe(true);
    expect(uniception.unlocked).toBeFalsy();

    //Already-unlocked achievements should stay unlocked even if resources go back down:
    unicorns.value = 0;
    game.achievements.update();
    expect(conspiracy.unlocked).toBe(true);
  });

  test("update should evaluate starConditions independently of regular conditions", () => {
    const spaceOddity = game.achievements.get("spaceOddity");
    //Regular condition: ironWill + moon mission done
    //Star condition: same, plus fewer than 10 paragon

    game.ironWill = true;
    game.space.getProgram("moonMission").on = 1;

    game.resPool.get("paragon").value = 100; //Too much paragon for the star
    game.achievements.update();
    expect(spaceOddity.unlocked).toBe(true);
    expect(spaceOddity.starUnlocked).toBeFalsy();

    //Spend some paragon to satisfy the star condition too:
    game.resPool.get("paragon").value = 5;
    game.achievements.update();
    expect(spaceOddity.starUnlocked).toBe(true);
  });

  test("update should unlock badges whose condition becomes true", () => {
    //The "lotus" badge requires >= 50 total resets:
    game.stats.getStat("totalResets").val = 50;

    game.achievements.update();

    expect(game.achievements.getBadge("lotus").unlocked).toBe(true);
    expect(game.achievements.badgesUnlocked).toBe(true);
  });

  test("update should randomize the Lost Dates badge title", () => {
    //Force the 10% "mess with the player" branch:
    const randSpy = jest.spyOn(game, "rand").mockReturnValue(0);
    game.achievements.update();
    expect(game.achievements.getBadge("lostDates").title).toBe("⌛⌛⌛⌛⌛");
    randSpy.mockRestore();

    //Force the normal branch:
    jest.spyOn(game, "rand").mockReturnValue(99);
    game.achievements.update();
    expect(game.achievements.getBadge("lostDates").title).toBe("Lost Dates");
    randSpy.mockRestore();
  });

  //--------------------------------
  //          Reset
  //--------------------------------
  test("resetState should clear all unlock state", () => {
    game.achievements.unlockAchievement("unicornConspiracy");
    game.achievements.unlockStarAchievement("spaceOddity");
    game.achievements.unlockBadge("lotus");
    expect(game.achievements.hasUnlocked()).toBe(true);

    game.achievements.resetState();

    for (const ach of game.achievements.achievements) {
      expect(ach.unlocked).toBe(false);
      expect(ach.starUnlocked).toBe(false);
    }
    for (const badge of game.achievements.badges) {
      expect(badge.unlocked).toBe(false);
    }
    expect(game.achievements.badgesUnlocked).toBe(false);
    expect(game.achievements.hasUnlocked()).toBe(false);
  });

  //--------------------------------
  //         Save & Load
  //--------------------------------
  test("save should persist unlock state, & load should restore it", () => {
    game.achievements.unlockAchievement("unicornConspiracy");
    game.achievements.unlockStarAchievement("spaceOddity");
    game.achievements.unlockBadge("lotus");

    const saveData = {};
    game.achievements.save(saveData);

    //Only the persisted fields should be stored, keyed by name:
    expect(saveData.achievements.length).toBe(
      game.achievements.achievements.length,
    );
    const savedConspiracy = saveData.achievements.find(
      (a) => a.name === "unicornConspiracy",
    );
    expect(savedConspiracy.unlocked).toBe(true);
    expect(savedConspiracy.starUnlocked).toBe(false);
    const savedSpaceOddity = saveData.achievements.find(
      (a) => a.name === "spaceOddity",
    );
    expect(savedSpaceOddity.starUnlocked).toBe(true);
    expect(Object.keys(savedConspiracy).sort()).toEqual([
      "name",
      "starUnlocked",
      "unlocked",
    ]);

    expect(saveData.ach.badgesUnlocked).toBe(true);
    expect(saveData.ach.badges.find((b) => b.name === "lotus").unlocked).toBe(
      true,
    );

    //Wipe state, then restore from the save:
    game.achievements.resetState();
    game.achievements.load(saveData);

    expect(game.achievements.get("unicornConspiracy").unlocked).toBe(true);
    expect(game.achievements.get("spaceOddity").starUnlocked).toBe(true);
    expect(game.achievements.hasUnlocked()).toBe(true);
    expect(game.achievements.getBadge("lotus").unlocked).toBe(true);
    expect(game.achievements.badgesUnlocked).toBe(true);
  });

  test("load should tolerate legacy saves without badge data", () => {
    game.achievements.load({ achievements: [] }); //No saveData.ch section at all

    expect(game.achievements.badgesUnlocked).toBe(false);
    expect(game.achievements.getBadge("lotus").unlocked).toBe(false);
  });
});
