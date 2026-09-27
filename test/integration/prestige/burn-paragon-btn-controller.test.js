import { BurnParagonBtnController } from "@/src/components/science/BurnParagonBtnController";

describe("BurnParagonBtnController", () => {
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

  test("is hidden until paragon is earned", () => {
    const controller = new BurnParagonBtnController(game);
    const model = controller.fetchModel({});

    expect(model.visible).toBe(false);

    game.resPool.addResEvent("paragon", 100);
    controller.updateVisible(model);
    expect(model.visible).toBe(true);
  });
});
