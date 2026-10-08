import { createFakeGame } from "@/test/helpers/fake-game";
import { PraiseBtnController } from "@/src/components/religion/PraiseBtnController";
import { renderLabel } from "@/test/helpers/render-label";

describe("PraiseBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame({
      religion: {
        id: 2,
        faithRatio: 0,
        getApocryphaBonus: jest.fn(() => 0.1234),
        getRU: jest.fn(() => ({ on: false })),
        praise: jest.fn(),
      },
    });
    controller = new PraiseBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("shows the plain name while the faith ratio is zero", () => {
    const name = renderLabel(controller.getName({ options: {} }));
    expect(name).toBe("$religion.praiseBtn.label$");
  });

  it("appends the apocrypha progress once faith starts accumulating", () => {
    game.religion.faithRatio = 0.5;
    const name = renderLabel(controller.getName({ options: {} }));
    expect(name).toContain("$religion.praiseBtn.label$");
    expect(name).toContain("%]");
  });

  it("describes the praise action", () => {
    expect(controller.getDescription({ options: {} })).toBe(
      "$religion.praiseBtn.desc$",
    );
  });

  it("praises the sun on click", () => {
    controller.clickHandler({}, {});
    expect(game.religion.praise).toHaveBeenCalledTimes(1);
  });
});
