// Unit tests for classes.village.ui.FestivalButtonController — the controller
// behind the village tab's hold-festival button and its x10/x100 links.
// Written test-first to pin behavior before the ES2015 class conversion.
import { classes } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";

// Festival costs per holdQuantity unit:
// 1500 manpower, 5000 culture, 2500 parchment.
function resPoolWith({ manpower, culture, parchment }) {
  return {
    get: jest.fn((name) => ({
      name,
      value: { manpower, culture, parchment }[name] ?? 0,
    })),
    hasRes: jest.fn(() => true),
    addResEvent: jest.fn(),
  };
}

function gameWithResources(resources) {
  const game = createFakeGame();
  game.resPool = resPoolWith(resources);
  return game;
}

describe("classes.village.ui.FestivalButtonController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = gameWithResources({
      manpower: 0,
      culture: 0,
      parchment: 0,
    });
    controller = new classes.village.ui.FestivalButtonController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.village.ui.FestivalButtonController");
  });

  it("inherits from VillageButtonController", () => {
    expect(controller).toBeInstanceOf(
      classes.village.ui.VillageButtonController,
    );
  });

  describe("content", () => {
    it("owns its name and description", () => {
      const model = controller.fetchModel({});

      expect(model.name).toBe("$village.btn.festival$");
      expect(model.description).toBe("$village.btn.festival.desc$");
    });

    it("owns the festival prices", () => {
      const model = controller.fetchModel({});

      expect(model.prices).toEqual([
        { name: "manpower", val: 1500 },
        { name: "culture", val: 5000 },
        { name: "parchment", val: 2500 },
      ]);
    });

    it("holds one festival from the base click handler", () => {
      const model = controller.fetchModel({});

      model.handler();

      expect(game.village.holdFestival).toHaveBeenCalledWith(1);
    });
  });

  describe("fetchModel", () => {
    it("attaches x10 and x100 links with their titles", () => {
      const model = controller.fetchModel({});

      expect(model.x10Link.title).toBe("x10");
      expect(model.x100Link.title).toBe("x100");
    });

    it("hides both links when carnivals is not researched", () => {
      game.prestige.getPerk = jest.fn(() => ({ researched: false }));

      const model = controller.fetchModel({});

      expect(model.x10Link.visible).toBe(false);
      expect(model.x100Link.visible).toBe(false);
    });

    it("hides the links when the player can't afford a single festival", () => {
      game.prestige.getPerk = jest.fn(() => ({ researched: true }));
      game.opts.showNonApplicableButtons = false;

      const model = controller.fetchModel({});

      expect(model.x10Link.visible).toBe(false);
      expect(model.x100Link.visible).toBe(false);
    });

    it("shows both links when carnivals is researched and festivals are affordable", () => {
      game.prestige.getPerk = jest.fn(() => ({ researched: true }));
      game.resPool = resPoolWith({
        manpower: 150000,
        culture: 500000,
        parchment: 250000,
      });

      const model = controller.fetchModel({});

      expect(model.x10Link.visible).toBe(true);
      expect(model.x100Link.visible).toBe(true);
    });

    it("shows the links even when unaffordable if showNonApplicableButtons is on", () => {
      game.prestige.getPerk = jest.fn(() => ({ researched: true }));
      game.opts.showNonApplicableButtons = true;

      const model = controller.fetchModel({});

      expect(model.x10Link.visible).toBe(true);
      expect(model.x100Link.visible).toBe(true);
    });
  });

  describe("x10 link handler", () => {
    let model;

    beforeEach(() => {
      game.prestige.getPerk = jest.fn(() => ({ researched: true }));
      game.resPool = resPoolWith({
        manpower: 15000,
        culture: 50000,
        parchment: 25000,
      });
      model = controller.fetchModel({});
    });

    it("holds 10 festivals and pays 15000 manpower, 50000 culture, 25000 parchment", () => {
      const callback = jest.fn();

      model.x10Link.handler(null, callback);

      expect(game.village.holdFestival).toHaveBeenCalledWith(10);
      expect(game.resPool.addResEvent).toHaveBeenCalledWith("manpower", -15000);
      expect(game.resPool.addResEvent).toHaveBeenCalledWith("culture", -50000);
      expect(game.resPool.addResEvent).toHaveBeenCalledWith(
        "parchment",
        -25000,
      );
      expect(callback).toHaveBeenCalledWith({
        itemBought: true,
        reason: "paid-for",
      });
    });

    it("refuses to hold festivals when the resources ran out, without paying", () => {
      game.resPool = resPoolWith({
        manpower: 1000, // below the 1500/unit threshold
        culture: 50000,
        parchment: 25000,
      });
      const callback = jest.fn();

      model.x10Link.handler(null, callback);

      expect(game.village.holdFestival).not.toHaveBeenCalled();
      expect(game.resPool.addResEvent).not.toHaveBeenCalled();
      expect(callback).toHaveBeenCalledWith({
        itemBought: false,
        reason: "cannot-afford",
      });
    });
  });

  describe("x100 link handler", () => {
    it("holds 100 festivals and pays 100x the festival cost", () => {
      game.prestige.getPerk = jest.fn(() => ({ researched: true }));
      game.resPool = resPoolWith({
        manpower: 150000,
        culture: 500000,
        parchment: 250000,
      });
      const model = controller.fetchModel({});
      const callback = jest.fn();

      model.x100Link.handler(null, callback);

      expect(game.village.holdFestival).toHaveBeenCalledWith(100);
      expect(game.resPool.addResEvent).toHaveBeenCalledWith(
        "manpower",
        -150000,
      );
      expect(game.resPool.addResEvent).toHaveBeenCalledWith("culture", -500000);
      expect(game.resPool.addResEvent).toHaveBeenCalledWith(
        "parchment",
        -250000,
      );
      expect(callback).toHaveBeenCalledWith({
        itemBought: true,
        reason: "paid-for",
      });
    });
  });

  describe("updateVisible", () => {
    it("shows the button once drama is researched", () => {
      game.science.get = jest.fn(() => ({ researched: true }));
      const model = { visible: false };

      controller.updateVisible(model);

      expect(model.visible).toBe(true);
    });

    it("hides the button before drama is researched", () => {
      game.science.get = jest.fn(() => ({ researched: false }));
      const model = { visible: true };

      controller.updateVisible(model);

      expect(model.visible).toBe(false);
    });
  });

  describe("hasMultipleResources", () => {
    it("requires every festival resource scaled by the hold quantity", () => {
      game.resPool = resPoolWith({
        manpower: 1500,
        culture: 5000,
        parchment: 2500,
      });

      // Exactly one festival's worth: enough for x1, not for x10.
      expect(controller.hasMultipleResources(1)).toBe(true);
      expect(controller.hasMultipleResources(10)).toBe(false);
    });

    it("fails when any single resource falls short", () => {
      game.resPool = resPoolWith({
        manpower: 15000,
        culture: 49999, // one short
        parchment: 25000,
      });

      expect(controller.hasMultipleResources(10)).toBe(false);
    });
  });

  describe("getLinks", () => {
    it("returns the x100 and x10 links in render order", () => {
      const model = controller.fetchModel({});

      expect(controller.getLinks(model)).toEqual([
        model.x100Link,
        model.x10Link,
      ]);
    });
  });
});
