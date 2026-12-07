// Unit tests for classes.diplomacy.ui.AutoPinnedButtonController.
import { classes, com } from "../helpers/namespaces";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";
import { createFakeGame } from "../helpers/fake-game";

describe("classes.diplomacy.ui.AutoPinnedButtonController", () => {
  let restoreDojo;
  let game;
  let controller;

  beforeEach(() => {
    restoreDojo = installDojoStubs("create", "classes");

    game = createFakeGame();
    controller = new classes.diplomacy.ui.AutoPinnedButtonController(game);
  });

  afterEach(() => {
    restoreDojo();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.diplomacy.ui.AutoPinnedButtonController");
  });

  it("inherits from ButtonModernController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.ButtonModernController,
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
    it("returns labelOn when race is autoPinned", () => {
      const race = { name: "lizards", autoPinned: true };
      const model = { options: { race } };

      const name = controller.getName(model);

      expect(name).toBe("$trade.autopinned.labelOn$");
    });

    it("returns labelOff when race is not autoPinned", () => {
      const race = { name: "lizards", autoPinned: false };
      const model = { options: { race } };

      const name = controller.getName(model);

      expect(name).toBe("$trade.autopinned.labelOff$");
    });

    it("returns labelOn for leviathans when autoPinned is true", () => {
      const race = { name: "leviathans", autoPinned: true };
      const model = { options: { race } };

      const name = controller.getName(model);

      expect(name).toBe("$trade.autopinned.labelOn$");
    });

    it("returns labelOff for leviathans when autoPinned is false", () => {
      const race = { name: "leviathans", autoPinned: false };
      const model = { options: { race } };

      const name = controller.getName(model);

      expect(name).toBe("$trade.autopinned.labelOff$");
    });
  });

  describe("hasSellLink", () => {
    it("always returns false", () => {
      const model = { options: { race: { name: "lizards" } } };
      expect(controller.hasSellLink(model)).toBe(false);
    });
  });

  describe("updateVisible", () => {
    it("sets model.visible to true", () => {
      const model = { options: { race: { name: "lizards" } } };

      controller.updateVisible(model);

      expect(model.visible).toBe(true);
    });
  });
});
