// Unit tests for the OptimizeJobsButtonController — the Manage Jobs button
// in the village tab's Management panel.
import { createFakeGame } from "@/test/helpers/fake-game";
import { OptimizeJobsButtonController } from "@/src/components/village/OptimizeJobsButtonController";

describe("OptimizeJobsButtonController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    game.village = {
      leader: { trait: { name: "engineer" } },
      canHaveLeaderOrPromote: jest.fn(() => true),
      optimizeJobs: jest.fn(),
    };
    controller = new OptimizeJobsButtonController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("owns its name and description", () => {
    const model = controller.fetchModel({});

    expect(model.name).toBe("$village.btn.manage$");
    expect(model.description).toBe("$village.btn.manage.desc$");
  });

  it("optimizes the village on purchase", () => {
    const model = controller.fetchModel({});

    const result = controller.buyItem(model);

    expect(game.village.optimizeJobs).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ itemBought: true, reason: "item-is-free" });
  });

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
