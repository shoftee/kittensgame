// Unit tests for the prestige-tab button controllers: PrestigeBtn
// (perks), BurnParagon, and turnHGOff.
import { classes } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";
import { PrestigeBtnController } from "@/src/components/science/PrestigeBtnController";

describe("PrestigeBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    controller = new PrestigeBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is an ES module class", () => {
    expect(typeof PrestigeBtnController).toBe("function");
  });

  it("caches the perk metadata on the model", () => {
    const perk = { name: "huntingArmor", unlocked: true, researched: false };
    game.prestige.getPerk.mockReturnValue(perk);
    const model = { options: { id: "huntingArmor" } };

    expect(controller.getMetadata(model)).toBe(perk);
    expect(controller.getMetadata(model)).toBe(perk);
    expect(game.prestige.getPerk).toHaveBeenCalledTimes(1);
  });

  it("buys the perk through the inherited stackable flow once metaphysics is researched", () => {
    game.science.get.mockImplementation((name) => ({
      name,
      researched: name === "metaphysics",
    }));
    const perk = { name: "huntingArmor", unlocked: true, researched: false };
    game.prestige.getPerk.mockReturnValue(perk);
    const model = {
      options: { id: "huntingArmor" },
      metadata: perk,
      enabled: true,
    };
    jest.spyOn(controller, "hasResources").mockReturnValue(true);

    const result = controller.buyItem(model, {});

    expect(result.itemBought).toBe(true);
  });

  it("refuses to buy before metaphysics is researched", () => {
    game.science.get.mockReturnValue({ researched: false });
    const model = { options: { id: "huntingArmor" } };

    expect(controller.buyItem(model, {})).toEqual({
      itemBought: false,
      reason: "not-unlocked",
    });
  });

  it("shows an unlocked, unresearched perk", () => {
    game.prestige.hideResearched = false;
    const model = {
      metadata: { unlocked: true, researched: false },
    };
    controller.updateVisible(model);
    expect(model.visible).toBe(true);
  });

  it("hides a locked perk outside dev mode", () => {
    const model = {
      metadata: { unlocked: false, researched: false },
    };
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });

  it("hides researched perks when the panel hides researched ones", () => {
    game.prestige.hideResearched = true;
    const model = {
      metadata: { unlocked: true, researched: true },
    };
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });
});

describe("classes.ui.BurnParagonBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    controller = new classes.ui.BurnParagonBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.BurnParagonBtnController");
  });

  it("owns its name and description", () => {
    const model = controller.fetchModel({});

    expect(model.name).toBe("$prestige.btn.burnParagon.label$");
    expect(model.description).toBe("$prestige.btn.burnParagon.desc$");
  });

  it("discards the paragon on click", () => {
    game.discardParagon = jest.fn();

    controller.clickHandler({}, {});

    expect(game.discardParagon).toHaveBeenCalledTimes(1);
  });

  it("is visible when the player has paragon to burn", () => {
    game.resPool.get.mockImplementation((name) => ({
      name,
      value: name === "paragon" ? 10 : 0,
    }));
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(true);
  });

  it("is hidden when the player has no paragon", () => {
    game.resPool.get.mockImplementation((name) => ({
      name,
      value: 0,
    }));
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });
});

describe("classes.ui.turnHGOffButtonController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame({
      religion: {
        activeHolyGenocide: 0,
        getTU: jest.fn(() => ({ on: 0 })),
      },
    });
    controller = new classes.ui.turnHGOffButtonController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.turnHGOffButtonController");
  });

  it("owns its name and description", () => {
    const model = controller.fetchModel({});

    expect(model.name).toBe("$prestige.btn.turnHGOff.label$");
    expect(model.description).toBe("$prestige.btn.turnHGOff.desc$");
  });

  it("turns holy genocide off on click", () => {
    game.religion.turnHGOff = jest.fn();

    controller.clickHandler({}, {});

    expect(game.religion.turnHGOff).toHaveBeenCalledTimes(1);
  });

  it("is hidden while no holy genocide is running", () => {
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });

  it("is visible while an active holy genocide is in progress", () => {
    game.religion.activeHolyGenocide = 2;
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(true);
  });

  it("is visible while the holy genocide upgrade is toggled on", () => {
    game.religion.getTU.mockReturnValue({ on: 1 });
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(true);
  });
});
