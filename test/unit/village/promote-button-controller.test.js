// Unit tests for the PromoteButtonController — the Promote button in the
// village tab's Management panel, including its modifier-key bulk promote.
import { createFakeGame } from "@/test/helpers/fake-game";
import { PromoteButtonController } from "@/src/components/village/PromoteButtonController";

describe("PromoteButtonController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    game.village = {
      leader: { trait: { name: "engineer" } },
      canHaveLeaderOrPromote: jest.fn(() => true),
      promoteKittens: jest.fn(),
      promoteKittensRepeatedly: jest.fn(),
    };
    controller = new PromoteButtonController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("owns its name and description", () => {
    const model = controller.fetchModel({});

    expect(model.name).toBe("$village.btn.promote$");
    expect(model.description).toBe("$village.btn.promote.desc$");
  });

  it("promotes one kitten on a plain click", () => {
    const model = controller.fetchModel({});

    const result = controller.buyItem(model, {});

    expect(game.village.promoteKittens).toHaveBeenCalledTimes(1);
    expect(game.village.promoteKittensRepeatedly).not.toHaveBeenCalled();
    expect(result).toEqual({ itemBought: true, reason: "paid-for" });
  });

  it("promotes one kitten when no event is passed", () => {
    const model = controller.fetchModel({});

    controller.buyItem(model);

    expect(game.village.promoteKittens).toHaveBeenCalledTimes(1);
  });

  it.each(["shiftKey", "ctrlKey", "metaKey"])(
    "promotes repeatedly on %s",
    (modifier) => {
      const model = controller.fetchModel({});

      controller.buyItem(model, { [modifier]: true });

      expect(game.village.promoteKittensRepeatedly).toHaveBeenCalledTimes(1);
      expect(game.village.promoteKittens).not.toHaveBeenCalled();
    },
  );

  it("is visible with a leader who can promote", () => {
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(true);
  });

  it("stays hidden without a leader", () => {
    game.village.leader = null;
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });

  it("stays hidden when the leader cannot promote", () => {
    game.village.canHaveLeaderOrPromote.mockReturnValue(false);
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });
});
