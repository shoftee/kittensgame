// Unit tests for TranscendenceBtnController — the controller behind the
// transcendence upgrade buttons in the Religion tab's Cryptotheology panel.
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";
import { TranscendenceBtnController } from "@/src/components/religion/TranscendenceBtnController";
import { BuildingStackableBtnController } from "@/src/components/BuildingStackableBtnController";

describe("TranscendenceBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    game.religion.getTU = jest.fn(() => ({ name: "blackObelisk" }));
    controller = new TranscendenceBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.TranscendenceBtnController");
  });

  it("inherits from BuildingStackableBtnController", () => {
    expect(controller).toBeInstanceOf(BuildingStackableBtnController);
  });

  describe("defaults", () => {
    it("hides the tooltip name", () => {
      expect(controller.defaults().tooltipName).toBe(false);
    });
  });

  describe("getMetadata", () => {
    it("looks the upgrade up by id", () => {
      const metadata = { name: "blackObelisk" };
      game.religion.getTU.mockReturnValue(metadata);
      const model = { options: { id: "blackObelisk" } };

      expect(controller.getMetadata(model)).toBe(metadata);
      expect(game.religion.getTU).toHaveBeenCalledWith("blackObelisk");
    });

    it("caches the metadata on the model", () => {
      const model = { options: { id: "blackObelisk" } };

      controller.getMetadata(model);
      controller.getMetadata(model);

      expect(game.religion.getTU).toHaveBeenCalledTimes(1);
      expect(model.metaCached).toEqual({ name: "blackObelisk" });
    });
  });
});
