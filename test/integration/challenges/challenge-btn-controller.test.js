import { ChallengeBtnController } from "@/src/components/challenges/ChallengeBtnController";
import { GamePage } from "@/src/game/GamePage";
import { UISystem } from "@/src/game/DesktopUI";

describe("ChallengeBtnController", () => {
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

  test("buyItem toggles a challenge's pending state and is always free", () => {
    const controller = new ChallengeBtnController(game);
    const model = controller.fetchModel({ id: "pacifism" });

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
});
