import { CraftButtonController } from "@/src/components/workshop/CraftButtonController";
import { GamePage } from "@/src/game/GamePage";
import { UISystem } from "@/src/game/DesktopUI";

describe("CraftButtonController", () => {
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

  test("buyItem internals should work properly for crafting steel", () => {
    const controller = new CraftButtonController(game);
    const model = controller.fetchModel({ recipe: "steel" });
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
});
