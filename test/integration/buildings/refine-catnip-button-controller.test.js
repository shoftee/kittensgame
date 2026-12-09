import { RefineCatnipButtonController } from "@/src/components/buildings/RefineCatnipButtonController";
import { GamePage } from "@/src/game/GamePage";
import { UISystem } from "@/src/game/DesktopUI";

describe("RefineCatnipButtonController", () => {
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
    game.fulfillment.update();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test("Refine Catnip ×100 should fail if there isn't enough catnip", () => {
    const controller = new RefineCatnipButtonController(game);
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
    const controller = new RefineCatnipButtonController(game);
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
});
