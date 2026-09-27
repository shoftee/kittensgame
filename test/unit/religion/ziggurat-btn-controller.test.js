import { com } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";

describe("com.nuclearunicorn.game.ui.ZigguratBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    controller = new com.nuclearunicorn.game.ui.ZigguratBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.ZigguratBtnController");
  });

  it("hides the tooltip name", () => {
    expect(controller.defaults().tooltipName).toBe(false);
  });
});
