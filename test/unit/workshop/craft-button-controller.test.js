// Unit tests for CraftButtonController (src/components/workshop).
import { createFakeGame } from "@/test/helpers/fake-game";
import { ButtonController } from "@/src/components/ButtonController";
import { CraftButtonController } from "@/src/components/workshop/CraftButtonController";
import { renderLabel } from "@/test/helpers/render-label";

describe("CraftButtonController", () => {
  let game;
  let controller;

  // A real craft definition served by game.workshop.getCraft / getCraftPrice.
  function craftFor(overrides = {}) {
    return {
      name: "beam",
      label: "Wooden Beam",
      value: 0,
      progress: 0.5,
      unlocked: true,
      description: "Craft it",
      tier: 1,
      progressHandicap: 1,
      isLimitedAmt: false,
      ...overrides,
    };
  }

  // A fully-formed model as initModel + fetchModel produce it, with the
  // options a real CraftButton gets passed.
  function modelFor(craft, options = {}) {
    return {
      options: {
        recipe: "beam",
        ...options,
      },
      craft,
    };
  }

  beforeEach(() => {
    game = createFakeGame({
      science: {
        get: jest.fn(() => ({ researched: false })),
        getPolicy: jest.fn(),
      },
      village: {
        sim: {
          assignCraftJob: jest.fn(() => true),
          unassignCraftJob: jest.fn(),
        },
        getFreeEngineers: jest.fn(() => 100),
        getWorkerKittens: jest.fn(() => 100),
      },
      workshop: {
        getCraft: jest.fn(),
        getCraftPrice: jest.fn(() => []),
        craft: jest.fn(() => true),
      },
      workshopTab: { updateTab: jest.fn() },
      toDisplayPercentage: jest.fn(() => "50"),
      getResCraftRatio: jest.fn(() => 0),
      getCraftRatio: jest.fn(() => 0),
      getEffect: jest.fn(() => 0),
    });
    // The workshop fetchModel's LINK_AMOUNTS.forEach uses `this.game`, which
    // resolves to the global `game` (sloppy-mode `this` = globalThis). Mirror
    // the browser's global so those link loops work.
    global.game = game;
    game.workshop.getCraft.mockImplementation((name) => craftFor({ name }));
    controller = new CraftButtonController(game);
  });

  afterEach(() => {
    delete global.game;
    jest.restoreAllMocks();
  });

  it("is a module class", () => {
    expect(typeof CraftButtonController).toBe("function");
  });

  it("inherits from ButtonController", () => {
    expect(controller).toBeInstanceOf(ButtonController);
  });

  describe("defaults", () => {
    it("sets hasResourceHover", () => {
      expect(controller.defaults().hasResourceHover).toBe(true);
    });
  });

  describe("initModel / getCraft", () => {
    it("stores the craft on the model", () => {
      const craft = craftFor({ name: "beam" });
      game.workshop.getCraft.mockReturnValue(craft);
      const model = controller.initModel({ recipe: "beam" });
      expect(model.craft).toBe(craft);
    });

    it("getCraft returns from the workshop", () => {
      const craft = craftFor();
      game.workshop.getCraft.mockReturnValue(craft);
      expect(controller.getCraft(modelFor(craft))).toBe(craft);
      expect(game.workshop.getCraft).toHaveBeenCalledWith("beam");
    });
  });

  describe("getRecipeKey", () => {
    it("keys the craft button by its craft row name", () => {
      const craft = craftFor({ name: "beam" });
      expect(controller.getRecipeKey(modelFor(craft))).toBe("craft:beam");
    });
  });

  describe("updateVisible", () => {
    it("is visible when the craft is unlocked", () => {
      const model = modelFor(craftFor({ unlocked: true }));
      controller.updateVisible(model);
      expect(model.visible).toBe(true);
    });

    it("is hidden when the craft is locked", () => {
      const model = modelFor(craftFor({ unlocked: false }));
      controller.updateVisible(model);
      expect(model.visible).toBe(false);
    });
  });

  describe("getName", () => {
    it("renders label, value, and progress when mechanization is researched", () => {
      game.science.get.mockReturnValue({ researched: true });
      game.toDisplayPercentage.mockReturnValue("75");
      const craft = craftFor({ value: 4, progress: 0.75 });
      const name = renderLabel(controller.getName(modelFor(craft)));
      expect(name).toContain("Wooden Beam");
      expect(name).toContain("(4)");
      expect(name).toContain("[75%]");
    });

    it("caps displayed progress at 99", () => {
      game.science.get.mockReturnValue({ researched: true });
      game.toDisplayPercentage.mockReturnValue("104");
      const craft = craftFor({ value: 1, progress: 1.1 });
      const name = renderLabel(controller.getName(modelFor(craft)));
      expect(name).toContain("[99%]");
    });

    it("zero-pads a single-digit progress", () => {
      game.science.get.mockReturnValue({ researched: true });
      game.toDisplayPercentage.mockReturnValue("7");
      const craft = craftFor({ value: 1, progress: 0.07 });
      const name = renderLabel(controller.getName(modelFor(craft)));
      expect(name).toContain("[07%]");
    });

    it("returns the craft label without mechanization", () => {
      game.science.get.mockReturnValue({ researched: false });
      const craft = craftFor();
      const name = renderLabel(controller.getName(modelFor(craft)));
      expect(name).toBe("Wooden Beam");
    });
  });

  describe("content", () => {
    it("owns the craft label and description", () => {
      const model = controller.fetchModel({ recipe: "beam" });

      expect(model.name).toBe("Wooden Beam");
      expect(model.description).toBe("Craft it");
    });

    it("owns the craft price from the workshop", () => {
      game.workshop.getCraftPrice.mockReturnValue([{ name: "wood", val: 175 }]);
      const model = controller.fetchModel({ recipe: "beam" });

      expect(model.prices).toEqual([{ name: "wood", val: 175 }]);
    });
  });

  describe("getDescription", () => {
    it("appends the effectiveness bonus when craftBonus is positive", () => {
      game.getResCraftRatio.mockReturnValue(0.1);
      game.getCraftRatio.mockReturnValue(0);
      const craft = craftFor({ description: "Harvest" });
      const desc = controller.getDescription(modelFor(craft));
      expect(desc).toContain("Harvest");
      expect(desc).toContain("workshop.craftBtn.desc.effectivenessBonus");
    });

    it("does not append the effectiveness bonus for wood craft ratio vs base", () => {
      // wooden craft: craftBonus -= getCraftRatio(); here both 0 so bonus not positive
      game.getResCraftRatio.mockReturnValue(0);
      game.getCraftRatio.mockReturnValue(1);
      const craft = craftFor({ name: "wood", description: "Wood" });
      const desc = controller.getDescription(modelFor(craft));
      expect(desc).not.toContain("effectivenessBonus");
    });

    it("appends tier, craftRatio, progressHandicap, and craftsPerSecond when mechanized", () => {
      game.science.get.mockReturnValue({ researched: true });
      game.getResCraftRatio.mockReturnValue(0);
      game.getCraftRatio.mockReturnValue(0);
      game.getEffect.mockImplementation((name) =>
        name.startsWith("t1CraftRatio") ? 1.5 : 0,
      );
      game.getDisplayValueExt =
        game.getDisplayValueExt || jest.fn((v) => String(v));
      game.workshop.getEffectEngineer = jest.fn(() => 10);
      const craft = craftFor({
        description: "Harvest",
        progressHandicap: 1.5,
        value: 5,
      });
      const desc = controller.getDescription(modelFor(craft));
      expect(desc).toContain("workshop.craftBtn.desc.tier");
      expect(desc).toContain("workshop.craftBtn.desc.craftRatio");
      expect(desc).toContain("workshop.craftBtn.desc.progressHandicap");
      expect(desc).toContain("workshop.craftBtn.desc.craftsPerSecond");
    });

    it("shows infinite countdown when craftsPerSecond is not positive", () => {
      game.science.get.mockReturnValue({ researched: true });
      game.getEffect.mockReturnValue(0);
      game.workshop.getEffectEngineer = jest.fn(() => 0);
      const craft = craftFor({ value: 1, description: "Harvest" });
      const desc = controller.getDescription(modelFor(craft));
      expect(desc).toContain("workshop.craftBtn.desc.countdown");
    });

    it("shows a unit countdown when craftsPerSecond is at most half", () => {
      game.science.get.mockReturnValue({ researched: true });
      game.getEffect.mockReturnValue(0);
      game.workshop.getEffectEngineer = jest.fn(() => 0.4);
      game.getTicksPerSecondUI = jest.fn(() => 1);
      game.toDisplaySeconds = jest.fn(() => "2s");
      const craft = craftFor({ value: 2, description: "Harvest" });
      const desc = controller.getDescription(modelFor(craft));
      expect(desc).toContain("workshop.craftBtn.desc.countdown");
    });
  });

  describe("assignCraftJob / unassignCraftJob", () => {
    it("assigns up to value engineers and bumps the craft value", () => {
      const craft = craftFor({ value: 1 });
      const model = modelFor(craft);
      game.village.getFreeEngineers.mockReturnValue(3);
      controller.assignCraftJob(model, 2);
      expect(game.village.sim.assignCraftJob).toHaveBeenCalledTimes(2);
      expect(craft.value).toBe(3);
      expect(game.workshopTab.updateTab).toHaveBeenCalled();
    });

    it("caps assigned jobs at the free engineer count", () => {
      const craft = craftFor({ value: 0 });
      const model = modelFor(craft);
      game.village.getFreeEngineers.mockReturnValue(1);
      controller.assignCraftJob(model, 5);
      expect(game.village.sim.assignCraftJob).toHaveBeenCalledTimes(1);
      expect(craft.value).toBe(1);
    });

    it("stops assigning on a failed assignment", () => {
      const craft = craftFor({ value: 0 });
      const model = modelFor(craft);
      game.village.sim.assignCraftJob
        .mockReturnValueOnce(true)
        .mockReturnValueOnce(false);
      game.village.getFreeEngineers.mockReturnValue(5);
      controller.assignCraftJob(model, 3);
      expect(game.village.sim.assignCraftJob).toHaveBeenCalledTimes(2);
      expect(craft.value).toBe(1);
    });

    it("unassigns up to value engineers and decrements the craft value", () => {
      const craft = craftFor({ value: 4 });
      const model = modelFor(craft);
      controller.unassignCraftJob(model, 3);
      expect(game.village.sim.unassignCraftJob).toHaveBeenCalledTimes(3);
      expect(craft.value).toBe(1);
      expect(game.workshopTab.updateTab).toHaveBeenCalled();
    });

    it("unassigns no more than the current craft value", () => {
      const craft = craftFor({ value: 1 });
      const model = modelFor(craft);
      controller.unassignCraftJob(model, 5);
      expect(game.village.sim.unassignCraftJob).toHaveBeenCalledTimes(1);
      expect(craft.value).toBe(0);
    });
  });

  describe("fetchModel", () => {
    it("builds unassign/assign links when mechanization is researched", () => {
      game.science.get.mockReturnValue({ researched: true });
      game.village.getWorkerKittens.mockReturnValue(100);
      const model = controller.fetchModel({ recipe: "beam" });
      expect(model.assignCraftLinks.length).toBe(4); // +1, +5, +25, +100
      expect(model.unassignCraftLinks.length).toBe(4);
      expect(model.unassignCraftLinks[0].title).toBe("[-]");
      expect(model.assignCraftLinks[0].title).toBe("[+]");
      expect(model.assignCraftLinks.some((l) => l.title === "[+100]")).toBe(
        true,
      );
    });

    it("omits large-amount links when there are too few engineers", () => {
      game.science.get.mockReturnValue({ researched: true });
      game.village.getWorkerKittens.mockReturnValue(10); // < 100, so +100 omitted
      const model = controller.fetchModel({ recipe: "beam" });
      expect(model.assignCraftLinks.some((l) => l.title === "[+100]")).toBe(
        false,
      );
      expect(model.assignCraftLinks.some((l) => l.title === "[+25]")).toBe(
        false,
      );
      expect(model.assignCraftLinks.some((l) => l.title === "[+5]")).toBe(true);
    });

    it("leaves the link lists empty without mechanization", () => {
      game.science.get.mockReturnValue({ researched: false });
      const model = controller.fetchModel({ recipe: "beam" });
      expect(model.assignCraftLinks).toEqual([]);
      expect(model.unassignCraftLinks).toEqual([]);
    });
  });

  describe("buyItem", () => {
    it("returns paid-for when the craft succeeds", () => {
      game.workshop.craft.mockReturnValue(true);
      const model = modelFor(craftFor());
      expect(controller.buyItem(model, {})).toEqual({
        itemBought: true,
        reason: "paid-for",
      });
    });

    it("returns cannot-afford when the craft fails", () => {
      game.workshop.craft.mockReturnValue(false);
      const model = modelFor(craftFor());
      expect(controller.buyItem(model, {})).toEqual({
        itemBought: false,
        reason: "cannot-afford",
      });
    });
  });

  describe("link handlers", () => {
    it("assign link handler calls assignCraftJob", () => {
      game.science.get.mockReturnValue({ researched: true });
      game.village.getWorkerKittens.mockReturnValue(100);
      const model = controller.fetchModel({ recipe: "beam" });
      const spy = jest.spyOn(controller, "assignCraftJob");
      model.assignCraftLinks[0].handler();
      expect(spy).toHaveBeenCalledWith(model, 1);
    });

    it("unassign link handler calls unassignCraftJob", () => {
      game.science.get.mockReturnValue({ researched: true });
      game.village.getWorkerKittens.mockReturnValue(100);
      const model = controller.fetchModel({ recipe: "beam" });
      const spy = jest.spyOn(controller, "unassignCraftJob");
      model.unassignCraftLinks[0].handler();
      expect(spy).toHaveBeenCalledWith(model, 1);
    });

    it("large assign link handler passes its amount", () => {
      game.science.get.mockReturnValue({ researched: true });
      game.village.getWorkerKittens.mockReturnValue(100);
      const model = controller.fetchModel({ recipe: "beam" });
      const spy = jest.spyOn(controller, "assignCraftJob");
      const link = model.assignCraftLinks.find((l) => l.title === "[+100]");
      link.handler();
      expect(spy).toHaveBeenCalledWith(model, 100);
    });

    it("large unassign link handler passes its amount", () => {
      game.science.get.mockReturnValue({ researched: true });
      game.village.getWorkerKittens.mockReturnValue(100);
      const model = controller.fetchModel({ recipe: "beam" });
      const spy = jest.spyOn(controller, "unassignCraftJob");
      const link = model.unassignCraftLinks.find((l) => l.title === "[-25]");
      link.handler();
      expect(spy).toHaveBeenCalledWith(model, 25);
    });
  });

  describe("getLinks", () => {
    it("returns the unassign and assign link lists in render order", () => {
      game.science.get.mockReturnValue({ researched: true });
      game.village.getWorkerKittens.mockReturnValue(100);
      const model = controller.fetchModel({ recipe: "beam" });

      expect(controller.getLinks(model)).toEqual([
        model.unassignCraftLinks,
        model.assignCraftLinks,
      ]);
    });
  });
});
