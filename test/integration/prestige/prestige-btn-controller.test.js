import { PrestigeBtnController } from "@/src/components/science/PrestigeBtnController";
import { GamePage } from "@/src/game/GamePage";
import { UISystem } from "@/src/game/DesktopUI";

describe("PrestigeBtnController", () => {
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

    game.setUI(new UISystem("gameContainerId"));

    game.resetState();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test("buyItem internals should work properly for Renaissance", () => {
    const controller = new PrestigeBtnController(game);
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
});
