// Unit tests for classes.diplomacy.ui.FeedEldersButtonController.
import { classes, com } from "@/test/helpers/namespaces";
import { expectRegistered, installDojoStubs } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";

describe("classes.diplomacy.ui.FeedEldersButtonController", () => {
  let restoreDojo;
  let game;
  let controller;

  beforeEach(() => {
    restoreDojo = installDojoStubs("create", "classes");

    game = createFakeGame();
    controller = new classes.diplomacy.ui.FeedEldersButtonController(game);
    game.diplomacy.feedElders = jest.fn();
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.diplomacy.ui.FeedEldersButtonController");
  });

  it("inherits from ButtonController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.ButtonController,
    );
  });

  describe("content", () => {
    it("owns its name and description", () => {
      const model = controller.fetchModel({});

      expect(model.name).toBe("$trade.msg.elders.feed$");
      expect(model.description).toBe("$trade.msg.elders.feed.desc$");
    });
  });

  describe("clickHandler", () => {
    it("feeds one necrocorn by default", () => {
      controller.clickHandler({}, {});

      expect(game.diplomacy.feedElders).toHaveBeenCalledWith(1);
    });

    it("feeds the configured batch size on ctrl-click", () => {
      game.opts.batchSize = 2;

      controller.clickHandler({}, { ctrlKey: true });

      expect(game.diplomacy.feedElders).toHaveBeenCalledWith(2);
    });

    it("feeds the configured batch size on meta-click", () => {
      game.opts.batchSize = 2;

      controller.clickHandler({}, { metaKey: true });

      expect(game.diplomacy.feedElders).toHaveBeenCalledWith(2);
    });

    it("feeds one necrocorn on ctrl-click when batchSize is unset", () => {
      game.opts.batchSize = undefined;

      controller.clickHandler({}, { ctrlKey: true });

      expect(game.diplomacy.feedElders).toHaveBeenCalledWith(1);
    });

    it("feeds a big batch on shift-click", () => {
      controller.clickHandler({}, { shiftKey: true });

      expect(game.diplomacy.feedElders).toHaveBeenCalledWith(10000);
    });
  });
});
