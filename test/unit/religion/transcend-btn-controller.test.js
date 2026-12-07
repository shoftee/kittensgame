import { createFakeGame } from "@/test/helpers/fake-game";
import { TranscendBtnController } from "@/src/components/religion/TranscendBtnController";

describe("TranscendBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame({
      religion: {
        id: 2,
        transcendenceTier: 2,
        _getTranscendNextPrice: jest.fn(() => 1e9),
        getRU: jest.fn(() => ({ on: true })),
        transcend: jest.fn(),
        transcendenceUpgrades: [
          { name: "blackObelisk", tier: 1, unlocked: false },
          { name: "blackNexus", tier: 3, unlocked: false },
        ],
      },
      opts: {
        batchSize: 10,
        noConfirm: true,
        highlightUnavailable: true,
      },
    });
    controller = new TranscendBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("appends the transcendence tier once the player has transcended", () => {
    const name = controller.getName({ options: {} });
    expect(name).toBe("$religion.transcendBtn.label$ [2]");
  });

  it("leaves the name bare before the first transcendence", () => {
    game.religion.transcendenceTier = 0;
    const name = controller.getName({ options: {} });
    expect(name).toBe("$religion.transcendBtn.label$");
  });

  it("describes the transcend action", () => {
    expect(controller.getDescription({ options: {} })).toBe(
      "$religion.transcendBtn.desc$",
    );
  });

  it("transcends and unlocks tier-gated upgrades on click", () => {
    controller.clickHandler({}, {});
    expect(game.religion.transcend).toHaveBeenCalledTimes(1);
    expect(game.religion.transcendenceUpgrades[0].unlocked).toBe(true);
    expect(game.religion.transcendenceUpgrades[1].unlocked).toBe(false);
  });

  it("enables the button while the next price is finite", () => {
    const model = {};
    controller.updateEnabled(model);
    expect(model.enabled).toBe(true);
  });

  it("disables the button and flags it limited once the price reaches infinity", () => {
    game.religion._getTranscendNextPrice.mockReturnValue(Infinity);
    const model = {};
    controller.updateEnabled(model);
    expect(model.enabled).toBe(false);
    expect(model.highlightUnavailable).toBe(true);
    expect(model.resourceIsLimited).toBe(true);
  });

  it("is visible only when the transcendence upgrade is active", () => {
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(true);

    game.religion.getRU.mockReturnValue({ on: false });
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });
});
