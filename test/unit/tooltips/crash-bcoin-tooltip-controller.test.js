// Unit tests for the CrashBcoin button's tooltip controller.
import { installDojoStubs } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";
import { installCryptoEconomy } from "@/test/helpers/crypto-economy";
import { CrashBcoinButtonController } from "@/src/components/trade/CrashBcoinButtonController";

describe("CrashBcoinTooltipController", () => {
  let restoreDojo;
  let game;
  let controller;

  beforeEach(() => {
    restoreDojo = installDojoStubs("create", "classes");

    game = createFakeGame();
    global.game = game;
    controller = new CrashBcoinButtonController(game);
  });

  afterEach(() => {
    restoreDojo();
    delete global.game;
    jest.restoreAllMocks();
  });

  it("attaches the time-crystal price models built from the live crypto price", () => {
    installCryptoEconomy(game, { moonOutpost: 0 });
    game.resPool.get = jest.fn(() => ({
      value: 1000,
      maxValue: 0,
      title: "time crystal",
      name: "timeCrystal",
    }));
    const model = { prices: controller.getPrices() };

    controller.getTooltipController().extendModel(model);

    expect(model.priceModels[0].name).toBe("timeCrystal");
    expect(model.priceModels[0].val).toBe(32);
    expect(model.priceModels[0].hasResources).toBe(true);
  });
});
