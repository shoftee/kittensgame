// Unit tests for ChallengeBtnController.
import { createFakeGame } from "@/test/helpers/fake-game";
import { installDojoStubs } from "@/test/helpers/dojo";
import { renderLabel } from "@/test/helpers/render-label";
import { MetadataBtnController } from "@/src/components/MetadataBtnController";
import { ChallengeBtnController } from "@/src/components/challenges/ChallengeBtnController";

describe("ChallengeBtnController", () => {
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
    controller = new ChallengeBtnController(game);
  });

  afterEach(() => {
    restoreDojo();
  });

  it("inherits from MetadataBtnController", () => {
    expect(controller).toBeInstanceOf(MetadataBtnController);
  });

  describe("initModel", () => {
    it("sets multiplyEffects to true", () => {
      const model = controller.initModel({});
      expect(model.multiplyEffects).toBe(true);
    });
  });

  describe("getMetadata", () => {
    it("returns challenge metadata from game.challenges.getChallenge", () => {
      const challengeMeta = { name: "testChallenge", label: "Test" };
      game.challenges.getChallenge.mockReturnValue(challengeMeta);

      const model = { options: { id: "testChallenge" } };
      const meta = controller.getMetadata(model);

      expect(meta).toBe(challengeMeta);
      expect(game.challenges.getChallenge).toHaveBeenCalledWith(
        "testChallenge",
      );
    });

    it("caches metadata on model.metaCached", () => {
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
    it("returns special ironWill description when challenge is ironWill", () => {
      const model = {
        metadata: { name: "ironWill", effectDesc: "Iron Will Effect" },
      };
      game.bld.get.mockReturnValue({ val: 0 });

      const desc = controller.getDescription(model);

      expect(desc).toContain("$challendge.btn.desc$");
    });

    it("notes the reset even with a chronosphere in an ironWill game", () => {
      const model = {
        metadata: { name: "ironWill", effectDesc: "Iron Will Effect" },
      };
      game.bld.get.mockReturnValue({ val: 1 });

      const desc = controller.getDescription(model);

      expect(desc).toContain(
        "$challendge.btn.chronosphere.with.ironWill.desc$",
      );
    });

    it("returns standard description for non-ironWill challenges", () => {
      const model = {
        metadata: { name: "notIronWill", effectDesc: "Normal Effect" },
      };

      const desc = controller.getDescription(model);

      expect(desc).toContain("$challendge.btn.desc.new$");
    });
  });

  describe("getName", () => {
    function labelFor(overrides) {
      const model = {
        metadata: {
          name: "testChallenge",
          label: "Test Challenge",
          active: false,
          researched: false,
          pending: false,
          on: 0,
          ...overrides,
        },
      };

      return renderLabel(controller.getName(model));
    }

    it("returns current label when challenge is active", () => {
      const name = labelFor({ active: true });

      expect(name).toContain("($challendge.btn.active$)");
    });

    it("returns complete label when challenge is researched", () => {
      const name = labelFor({ researched: true });

      expect(name).toContain("($challendge.btn.complete$)");
    });

    it("renders a bare label when the challenge is neither active nor researched", () => {
      const name = labelFor({});

      expect(name).toBe("Test Challenge");
      expect(name).not.toContain("label-content");
    });

    it("wraps the label once the challenge carries a state marker", () => {
      const name = labelFor({ researched: true });

      expect(name).toContain('class="label-content"');
    });

    it("prefers current over complete when the challenge is both active and researched", () => {
      const name = labelFor({ active: true, researched: true });

      expect(name).toContain("($challendge.btn.active$)");
      expect(name).not.toContain("$challendge.btn.complete$");
    });

    it("includes pending indicator when challenge is pending", () => {
      const name = labelFor({ pending: true });

      expect(name).toContain("($challendge.pending$)");
    });

    it("includes on count when challenge has completions", () => {
      const name = labelFor({ on: 3 });

      expect(name).toContain("(3)");
    });
  });

  describe("getPrices", () => {
    it("is empty, since no challenge has a price", () => {
      expect(controller.getPrices({})).toEqual([]);
    });
  });

  describe("buyItem", () => {
    it("toggles pending and returns success", () => {
      const model = { metadata: { pending: false } };
      const event = {};

      const result = controller.buyItem(model, event);

      expect(result.itemBought).toBe(true);
      expect(result.reason).toBe("item-is-free");
      expect(model.metadata.pending).toBe(true);
    });
  });

  describe("togglePending", () => {
    it("applies pending for ironWill", () => {
      const model = { metadata: { name: "ironWill" } };

      controller.togglePending(model);

      expect(game.challenges.applyPending).toHaveBeenCalledWith(true);
    });

    it("toggles pending flag for other challenges", () => {
      const model = { metadata: { name: "notIronWill", pending: false } };

      controller.togglePending(model);

      expect(model.metadata.pending).toBe(true);
      expect(game.challenges.applyPending).not.toHaveBeenCalled();

      controller.togglePending(model);
      expect(model.metadata.pending).toBe(false);
    });
  });

  describe("updateVisible", () => {
    it("sets visible to true when challenge is unlocked", () => {
      const model = { metadata: { unlocked: true } };

      controller.updateVisible(model);

      expect(model.visible).toBe(true);
    });

    it("sets visible to false when challenge is locked", () => {
      const model = { metadata: { unlocked: false } };

      controller.updateVisible(model);

      expect(model.visible).toBe(false);
    });
  });

  describe("updateEnabled", () => {
    it("always sets enabled to true", () => {
      const model = {};

      controller.updateEnabled(model);

      expect(model.enabled).toBe(true);
    });
  });
});
