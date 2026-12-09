import { GatherCatnipButtonController } from "@/src/components/buildings/GatherCatnipButtonController";
import { GamePage } from "@/src/game/GamePage";
import { UISystem } from "@/src/game/DesktopUI";

describe("GatherCatnipButtonController", () => {
  let game;

  beforeEach(() => {
    global.gamePage = global.game = new GamePage();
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
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test("gathering catnip should be free & always succeed", () => {
    const controller = new GatherCatnipButtonController(game);
    const model = controller.fetchModel({}); //We don't really need any properties in the model for this one

    //Gathering catnip should be free & always succeed:
    expect(game.resPool.get("catnip").value).toBe(0);

    const { itemBought, reason } = controller.buyItem(model, null);
    expect(itemBought).toBe(true);
    expect(reason).toBe("item-is-free");
    expect(game.resPool.get("catnip").value).toBe(1);
  });

  test("gathering catnip should activate cheat mode after 2500 rapid clicks in iron will-less games", () => {
    const controller = new GatherCatnipButtonController(game);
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
    const controller = new GatherCatnipButtonController(game);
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
});
