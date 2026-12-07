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
