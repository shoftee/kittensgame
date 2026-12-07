// Unit tests for classes.trade.ui.SendExplorersButtonController.
// Sending explorers either discovers a new race (notice message) or, when
// every race has been found, refunds 950 manpower along with a failure
// message that hints at what the next race would require.
import { classes } from "@/test/helpers/namespaces";
import { expectRegistered, installDojoStubs } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";

describe("classes.trade.ui.SendExplorersButtonController", () => {
  let restoreDojo;
  let game;
  let controller;

  beforeEach(() => {
    restoreDojo = installDojoStubs("create", "classes");

    game = createFakeGame();
    controller = new classes.trade.ui.SendExplorersButtonController(game);
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.trade.ui.SendExplorersButtonController");
  });

  it("inherits from ButtonController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.ButtonController,
    );
  });

  describe("defaults", () => {
    it("sets hasResourceHover to true", () => {
      expect(controller.defaults().hasResourceHover).toBe(true);
    });

    it("sets simplePrices to false", () => {
      expect(controller.defaults().simplePrices).toBe(false);
    });
  });

  describe("content", () => {
    it("owns its name and description", () => {
      const model = controller.fetchModel({});

      expect(model.name).toBe("$trade.send.explorers$");
      expect(model.description).toBe("$trade.send.explorers.desc$");
    });

    it("owns the manpower price", () => {
      const model = controller.fetchModel({});

      expect(model.prices).toEqual([{ name: "manpower", val: 1000 }]);
    });
  });

  describe("clickHandler", () => {
    it("announces a newly discovered race without refunding manpower", () => {
      game.diplomacy.unlockRandomRace = jest.fn(() => ({ name: "lizards" }));

      controller.clickHandler({}, {});

      expect(game.diplomacy.unlockRandomRace).toHaveBeenCalledTimes(1);
      expect(game.msg).toHaveBeenCalledWith("$trade.new.civ$", "notice");
      expect(game.resPool.addResEvent).not.toHaveBeenCalled();
      expect(game.render).toHaveBeenCalledTimes(1);
    });

    it("announces nothing left to discover without a hint when races were hidden", () => {
      game.diplomacy.unlockRandomRace = jest.fn(() => null);
      game.diplomacy.get = jest.fn(() => ({ unlocked: true }));

      controller.clickHandler({}, {});

      expect(game.msg).toHaveBeenCalledWith(
        "$trade.new.failure$[$trade.new.hint.end$]",
      );
      expect(game.resPool.addResEvent).toHaveBeenCalledWith("manpower", 950);
      expect(game.render).toHaveBeenCalledTimes(1);
    });

    it("hints at nagas when they are still locked", () => {
      game.diplomacy.unlockRandomRace = jest.fn(() => null);
      const race = (name, unlocked) => ({ name, unlocked });
      game.diplomacy.get = jest.fn((name) => race(name, name !== "nagas"));

      controller.clickHandler({}, {});

      expect(game.msg).toHaveBeenCalledWith(
        "$trade.new.failure$[$trade.new.hint.nagas$]",
      );
      expect(game.resPool.addResEvent).toHaveBeenCalledWith("manpower", 950);
    });

    it("walks the hint ladder up to dragons", () => {
      game.diplomacy.unlockRandomRace = jest.fn(() => null);
      game.diplomacy.get = jest.fn((name) => ({
        name,
        unlocked: name !== "dragons",
      }));

      controller.clickHandler({}, {});

      expect(game.msg).toHaveBeenCalledWith(
        "$trade.new.failure$[$trade.new.hint.dragons$]",
      );
    });

    it("hints at zebras when they are still locked", () => {
      game.diplomacy.unlockRandomRace = jest.fn(() => null);
      game.diplomacy.get = jest.fn((name) => ({
        name,
        unlocked: name !== "zebras",
      }));

      controller.clickHandler({}, {});

      expect(game.msg).toHaveBeenCalledWith(
        "$trade.new.failure$[$trade.new.hint.zebras$]",
      );
    });

    it("hints at spiders when they are still locked", () => {
      game.diplomacy.unlockRandomRace = jest.fn(() => null);
      game.diplomacy.get = jest.fn((name) => ({
        name,
        unlocked: name !== "spiders",
      }));

      controller.clickHandler({}, {});

      expect(game.msg).toHaveBeenCalledWith(
        "$trade.new.failure$[$trade.new.hint.spiders$]",
      );
    });

    it("falls back to the end-of-exploration hint when everything is unlocked", () => {
      game.diplomacy.unlockRandomRace = jest.fn(() => null);
      game.diplomacy.get = jest.fn(() => ({ unlocked: true }));

      controller.clickHandler({}, {});

      expect(game.msg).toHaveBeenCalledWith(
        "$trade.new.failure$[$trade.new.hint.end$]",
      );
    });
  });
});
