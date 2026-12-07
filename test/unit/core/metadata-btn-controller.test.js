// Unit tests for MetadataBtnController.
import { createFakeGame } from "@/test/helpers/fake-game";
import { MetadataBtnController } from "@/src/components/MetadataBtnController";

// MetadataBtnController is abstract; getMetadata is the one method subclasses
// supply, so the tests drive it through a minimal concrete subclass.
class TestMetadataBtnController extends MetadataBtnController {
  constructor(game, controllerOpts, testMeta) {
    super(game, controllerOpts);
    this.testMeta = testMeta;
  }

  getMetadata() {
    return this.testMeta ?? null;
  }
}

describe("MetadataBtnController", () => {
  let game;

  function controllerWith(meta) {
    return new TestMetadataBtnController(game, undefined, meta);
  }

  function modelWith(meta) {
    return { metadata: meta };
  }

  beforeEach(() => {
    game = createFakeGame({ opts: {}, devMode: false });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("initModel", () => {
    it("attaches the metadata getMetadata returns", () => {
      const controller = controllerWith({ name: "mine" });

      const model = controller.initModel({});

      expect(model.metadata).toEqual({ name: "mine" });
    });

    it("stores the options on the model", () => {
      const controller = controllerWith({ name: "mine" });

      const model = controller.initModel({ name: "A" });

      expect(model.options).toEqual({ name: "A" });
    });

    it("leaves metadata unset when getMetadata returns null", () => {
      const controller = controllerWith(undefined);

      const model = controller.initModel({});

      expect(model.metadata).toBeUndefined();
    });
  });

  describe("getEffects", () => {
    it("returns the metadata effects", () => {
      const controller = controllerWith({ name: "mine" });

      expect(
        controller
          .getTooltipController()
          .getEffects(modelWith({ name: "mine", effects: { a: 1 } })),
      ).toEqual({
        a: 1,
      });
    });

    it("returns undefined when the metadata has none", () => {
      const controller = controllerWith({ name: "mine" });

      expect(
        controller
          .getTooltipController()
          .getEffects(modelWith({ name: "mine" })),
      ).toBeUndefined();
    });
  });

  describe("getTotalEffects", () => {
    it("returns the cached total effects", () => {
      const controller = controllerWith({ name: "mine" });

      expect(
        controller
          .getTooltipController()
          .getTotalEffects(
            modelWith({ name: "mine", totalEffectsCached: { a: 2 } }),
          ),
      ).toEqual({ a: 2 });
    });

    it("returns undefined when the metadata has none", () => {
      const controller = controllerWith({ name: "mine" });

      expect(
        controller
          .getTooltipController()
          .getTotalEffects(modelWith({ name: "mine" })),
      ).toBeUndefined();
    });
  });

  describe("getDescription", () => {
    it("returns the metadata description", () => {
      const controller = controllerWith({ name: "mine" });

      expect(
        controller.getDescription(
          modelWith({ name: "mine", description: "Builds stuff" }),
        ),
      ).toBe("Builds stuff");
    });

    it("returns undefined when there is no description", () => {
      const controller = controllerWith({ name: "mine" });

      expect(
        controller.getDescription(modelWith({ name: "mine" })),
      ).toBeUndefined();
    });
  });

  describe("getFlavor", () => {
    it("returns the metadata flavor", () => {
      const controller = controllerWith({ name: "mine" });

      expect(
        controller
          .getTooltipController()
          .getFlavor(modelWith({ name: "mine", flavor: "Smells" })),
      ).toBe("Smells");
    });

    it("returns undefined when there is no flavor", () => {
      const controller = controllerWith({ name: "mine" });

      expect(
        controller
          .getTooltipController()
          .getFlavor(modelWith({ name: "mine" })),
      ).toBeUndefined();
    });
  });

  describe("updateVisible", () => {
    it("shows the model when the metadata is unlocked", () => {
      const controller = controllerWith({ name: "mine" });

      const model = modelWith({ name: "mine", unlocked: true });
      controller.updateVisible(model);

      expect(model.visible).toBe(true);
    });

    it("hides a locked model outside devMode", () => {
      const controller = controllerWith({ name: "mine" });

      const model = modelWith({ name: "mine", unlocked: false });
      controller.updateVisible(model);

      expect(model.visible).toBe(false);
    });

    it("shows a locked model in devMode", () => {
      const controller = controllerWith({ name: "mine" });

      const model = modelWith({ name: "mine", unlocked: false });
      game.devMode = true;
      controller.updateVisible(model);

      expect(model.visible).toBe(true);
    });
  });
});
