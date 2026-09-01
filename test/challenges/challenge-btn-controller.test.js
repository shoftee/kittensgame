// Unit tests for classes.ui.ChallengeBtnController.
import { classes, com } from "../helpers/namespaces";
import { createFakeGame } from "../helpers/fake-game";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";

describe("classes.ui.ChallengeBtnController", () => {
  let restoreDojo;
  let game;
  let controller;

  beforeEach(() => {
    restoreDojo = installDojoStubs("create", "classes");

    game = createFakeGame({
      challenges: {
        getChallenge: jest.fn(() => ({
          name: "test",
          label: "Test",
          effectDesc: "Desc",
        })),
        applyPending: jest.fn(),
        active: null,
      },
      bld: { get: jest.fn(() => ({ val: 0 })) },
      getEffectDisplayParams: jest.fn(),
      opts: {},
    });
    controller = new classes.ui.ChallengeBtnController(game);
  });

  afterEach(() => {
    restoreDojo();
  });

  test("is registered under its dotted path", () => {
    expectRegistered("classes.ui.ChallengeBtnController");
  });

  test("inherits from BuildingBtnController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.BuildingBtnController,
    );
  });

  describe("initModel", () => {
    test("sets multiplyEffects to true", () => {
      const model = controller.initModel({});
      expect(model.multiplyEffects).toBe(true);
    });
  });

  describe("getMetadata", () => {
    test("returns challenge metadata from game.challenges.getChallenge", () => {
      const challengeMeta = { name: "testChallenge", label: "Test" };
      game.challenges.getChallenge.mockReturnValue(challengeMeta);

      const model = { options: { id: "testChallenge" } };
      const meta = controller.getMetadata(model);

      expect(meta).toBe(challengeMeta);
      expect(game.challenges.getChallenge).toHaveBeenCalledWith(
        "testChallenge",
      );
    });

    test("caches metadata on model.metaCached", () => {
      const challengeMeta = { name: "testChallenge", label: "Test" };
      game.challenges.getChallenge.mockReturnValue(challengeMeta);

      const model = { options: { id: "testChallenge" } };
      controller.getMetadata(model);
      const meta2 = controller.getMetadata(model);

      expect(meta2).toBe(challengeMeta);
      expect(model.metaCached).toBe(challengeMeta);
      expect(game.challenges.getChallenge).toHaveBeenCalledTimes(1);
    });
  });

  describe("getDescription", () => {
    test("returns special ironWill description when challenge is ironWill", () => {
      const model = {
        metadata: { name: "ironWill", effectDesc: "Iron Will Effect" },
      };
      game.bld.get.mockReturnValue({ val: 0 });

      const desc = controller.getDescription(model);

      expect(desc).toContain("$challendge.btn.desc$");
    });

    test("notes the reset even with a chronosphere in an ironWill game", () => {
      const model = {
        metadata: { name: "ironWill", effectDesc: "Iron Will Effect" },
      };
      game.bld.get.mockReturnValue({ val: 1 });

      const desc = controller.getDescription(model);

      expect(desc).toContain(
        "$challendge.btn.chronosphere.with.ironWill.desc$",
      );
    });

    test("returns standard description for non-ironWill challenges", () => {
      const model = {
        metadata: { name: "notIronWill", effectDesc: "Normal Effect" },
      };

      const desc = controller.getDescription(model);

      expect(desc).toContain("$challendge.btn.desc.new$");
    });
  });

  describe("getName", () => {
    test("returns current label when challenge is active", () => {
      const model = {
        metadata: {
          name: "testChallenge",
          label: "Test Challenge",
          active: true,
          researched: false,
          pending: false,
          on: 0,
        },
      };

      const name = controller.getName(model);

      expect(name).toContain("$challendge.btn.name.current$");
    });

    test("returns complete label when challenge is researched", () => {
      const model = {
        metadata: {
          name: "testChallenge",
          label: "Test Challenge",
          active: false,
          researched: true,
          pending: false,
          on: 0,
        },
      };

      const name = controller.getName(model);

      expect(name).toContain("$challendge.btn.name.complete$");
    });

    test("includes pending indicator when challenge is pending", () => {
      const model = {
        metadata: {
          name: "testChallenge",
          label: "Test Challenge",
          active: false,
          researched: false,
          pending: true,
          on: 0,
        },
      };

      const name = controller.getName(model);

      expect(name).toContain("$challendge.pending$");
    });

    test("includes on count when challenge has completions", () => {
      const model = {
        metadata: {
          name: "testChallenge",
          label: "Test Challenge",
          active: false,
          researched: false,
          pending: false,
          on: 3,
        },
      };

      const name = controller.getName(model);

      expect(name).toContain("(3)");
    });
  });

  describe("getPrices", () => {
    test("returns deep copy of challenge prices", () => {
      const model = {
        metadata: {
          prices: [{ name: "catnip", val: 100 }],
        },
      };

      const prices = controller.getPrices(model);

      expect(prices).toEqual([{ name: "catnip", val: 100 }]);
      expect(prices).not.toBe(model.metadata.prices);
    });
  });

  describe("buyItem", () => {
    test("toggles pending and returns success", () => {
      const model = { metadata: { pending: false } };
      const event = {};

      const result = controller.buyItem(model, event);

      expect(result.itemBought).toBe(true);
      expect(result.reason).toBe("item-is-free");
      expect(model.metadata.pending).toBe(true);
    });
  });

  describe("togglePending", () => {
    test("applies pending for ironWill", () => {
      const model = { metadata: { name: "ironWill" } };

      controller.togglePending(model);

      expect(game.challenges.applyPending).toHaveBeenCalledWith(true);
    });

    test("toggles pending flag for other challenges", () => {
      const model = { metadata: { name: "notIronWill", pending: false } };

      controller.togglePending(model);

      expect(model.metadata.pending).toBe(true);
      expect(game.challenges.applyPending).not.toHaveBeenCalled();

      controller.togglePending(model);
      expect(model.metadata.pending).toBe(false);
    });
  });

  describe("updateVisible", () => {
    test("sets visible to true when challenge is unlocked", () => {
      const model = { metadata: { unlocked: true } };

      controller.updateVisible(model);

      expect(model.visible).toBe(true);
    });

    test("sets visible to false when challenge is locked", () => {
      const model = { metadata: { unlocked: false } };

      controller.updateVisible(model);

      expect(model.visible).toBe(false);
    });
  });

  describe("updateEnabled", () => {
    test("always sets enabled to true", () => {
      const model = {};

      controller.updateEnabled(model);

      expect(model.enabled).toBe(true);
    });
  });
});
