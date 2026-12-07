import { createFakeGame } from "@/test/helpers/fake-game";
import { ResetFaithBtnController } from "@/src/components/religion/ResetFaithBtnController";
import { renderLabel } from "@/test/helpers/render-label";

describe("ResetFaithBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame({
      religion: {
        id: 2,
        transcendenceTier: 3,
        getRU: jest.fn((name) => ({ name, on: false })),
        resetFaith: jest.fn(),
      },
    });
    controller = new ResetFaithBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("labels the button without a multiplier when transcendence is off", () => {
    game.religion.getRU.mockImplementation((name) => ({
      name,
      on: name === "apocripha",
    }));
    const name = renderLabel(controller.getName({ options: {} }));
    expect(name).toContain("$religion.adoreBtn.label$");
    expect(name).not.toContain("×16");
  });

  it("labels the button with the squared-tier multiplier when transcendence is on", () => {
    game.religion.getRU.mockImplementation((name) => ({
      name,
      on: true,
    }));
    const name = renderLabel(controller.getName({ options: {} }));
    expect(name).toContain("×16"); // (3+1)^2
  });

  it("describes the adore action", () => {
    expect(controller.getDescription({ options: {} })).toBe(
      "$religion.adoreBtn.desc$",
    );
  });

  it("adores the galaxy on click", () => {
    controller.clickHandler({}, {});
    expect(game.religion.resetFaith).toHaveBeenCalledWith(1.01, true);
  });

  it("is visible only when apocripha is active", () => {
    const model = {};
    game.religion.getRU.mockImplementation((name) => ({
      name,
      on: name === "apocripha",
    }));
    controller.updateVisible(model);
    expect(model.visible).toBe(true);

    game.religion.getRU.mockImplementation((name) => ({ name, on: false }));
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });
});
