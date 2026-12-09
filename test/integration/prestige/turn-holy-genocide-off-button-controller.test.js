import { TurnHolyGenocideOffButtonController } from "@/src/components/science/TurnHolyGenocideOffButtonController";
import { GamePage } from "@/src/game/GamePage";
import { UISystem } from "@/src/game/DesktopUI";

describe("TurnHolyGenocideOffButtonController", () => {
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

  test("is hidden while no holy genocide is running", () => {
    const controller = new TurnHolyGenocideOffButtonController(game);
    const model = controller.fetchModel({});

    expect(model.visible).toBe(false);
  });

  test("appears once the holy genocide upgrade is toggled on", () => {
    const controller = new TurnHolyGenocideOffButtonController(game);
    const model = controller.fetchModel({});

    game.religion.getTU("holyGenocide").on = 1;
    controller.updateVisible(model);
    expect(model.visible).toBe(true);
  });

  test("appears while a holy genocide carries over from a save", () => {
    const controller = new TurnHolyGenocideOffButtonController(game);
    const model = controller.fetchModel({});

    game.religion.activeHolyGenocide = 1;
    controller.updateVisible(model);
    expect(model.visible).toBe(true);
  });
});
