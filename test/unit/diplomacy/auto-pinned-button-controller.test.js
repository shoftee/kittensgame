// Unit tests for classes.diplomacy.ui.AutoPinnedButtonController.
import { classes, com } from "@/test/helpers/namespaces";
import { expectRegistered, installDojoStubs } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";

describe("classes.diplomacy.ui.AutoPinnedButtonController", () => {
  let restoreDojo;
  let game;
  let controller;
  let leviathans;

  beforeEach(() => {
    restoreDojo = installDojoStubs("create", "classes");

    game = createFakeGame();
    leviathans = { name: "leviathans", pinned: false, autoPinned: false };
    game.diplomacy.get = jest.fn(() => leviathans);
    controller = new classes.diplomacy.ui.AutoPinnedButtonController(game);
  });

  afterEach(() => {
    restoreDojo();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.diplomacy.ui.AutoPinnedButtonController");
  });

  it("inherits from ButtonController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.ButtonController,
    );
  });

  describe("defaults", () => {
    it("sets hasResourceHover to false", () => {
      const defaults = controller.defaults();
      expect(defaults.hasResourceHover).toBe(false);
    });

    it("sets simplePrices to false", () => {
      const defaults = controller.defaults();
      expect(defaults.simplePrices).toBe(false);
    });
  });

  describe("getName", () => {
    it("returns labelOn when the leviathans are autoPinned", () => {
      leviathans.autoPinned = true;

      const name = controller.getName({});

      expect(name).toBe("$trade.autopinned.labelOn$");
    });

    it("returns labelOff when the leviathans are not autoPinned", () => {
      leviathans.autoPinned = false;

      const name = controller.getName({});

      expect(name).toBe("$trade.autopinned.labelOff$");
    });
  });

  describe("content", () => {
    it("owns its description", () => {
      const model = controller.fetchModel({});

      expect(model.description).toBe("$trade.autopinned.desc$");
    });
  });

  describe("fetchModel", () => {
    it("attaches the unpinned indicator", () => {
      const model = controller.fetchModel({});

      expect(model.pinLink.title).toBe("[ ]");
      expect(model.pinLink.tooltip).toBe("$trade.embassy.unpinned$");
    });

    it("attaches the pinned indicator", () => {
      leviathans.pinned = true;
      const model = controller.fetchModel({});

      expect(model.pinLink.title).toBe("[v]");
      expect(model.pinLink.tooltip).toBe("$trade.embassy.pinned$");
    });

    it("pins the leviathans when the link is clicked", () => {
      const model = controller.fetchModel({});

      model.pinLink.handler();

      expect(leviathans.pinned).toBe(true);
    });
  });

  describe("getLinks", () => {
    it("returns the pin link", () => {
      const model = controller.fetchModel({});

      expect(controller.getLinks(model)).toEqual([model.pinLink]);
    });
  });

  describe("clickHandler", () => {
    it("toggles the auto-pin state", () => {
      controller.clickHandler({}, {});
      expect(leviathans.autoPinned).toBe(true);

      controller.clickHandler({}, {});
      expect(leviathans.autoPinned).toBe(false);
    });
  });

  describe("hasSellLink", () => {
    it("always returns false", () => {
      const model = {};
      expect(controller.hasSellLink(model)).toBe(false);
    });
  });

  describe("updateVisible", () => {
    it("sets model.visible to true", () => {
      const model = {};

      controller.updateVisible(model);

      expect(model.visible).toBe(true);
    });
  });
});
