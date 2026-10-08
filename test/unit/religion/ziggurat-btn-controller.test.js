import { renderLabel } from "@/test/helpers/render-label";
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";
import { captureUndoEvents, undoHasLabel } from "@/test/helpers/undo";
import { ZigguratBtnController } from "@/src/components/religion/ZigguratBtnController";
import { BuildingStackableBtnController } from "@/src/components/BuildingStackableBtnController";

describe("ZigguratBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    controller = new ZigguratBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.ZigguratBtnController");
  });

  it("hides the tooltip name", () => {
    expect(controller.defaults().tooltipName).toBe(false);
  });

  it("keys the build queue factory under zigguratUpgrades", () => {
    expect(controller.getType()).toBe("zigguratUpgrades");
  });

  describe("getMetadata", () => {
    it("caches the ziggurat row on the model", () => {
      const row = { name: "unicornTomb", label: "Unicorn Tomb" };
      game.religion.getZU = jest.fn(() => row);
      const model = { options: { id: "unicornTomb" } };

      expect(controller.getMetadata(model)).toBe(row);
      expect(game.religion.getZU).toHaveBeenCalledWith("unicornTomb");
      expect(model.metaCached).toBe(row);
    });

    it("looks the row up only once per model", () => {
      game.religion.getZU = jest.fn(() => ({ name: "ivoryTower" }));
      const model = { options: { id: "ivoryTower" } };

      const first = controller.getMetadata(model);

      expect(controller.getMetadata(model)).toBe(first);
      expect(game.religion.getZU).toHaveBeenCalledTimes(1);
    });
  });

  describe("getName", () => {
    beforeEach(() => {
      game.religion.corruption = 0.5;
      game.toDisplayPercentage = jest.fn(() => "4");
    });

    it("decorates the marker label with the corruption progress", () => {
      const model = { metadata: { name: "marker", label: "Marker", val: 1 } };

      expect(renderLabel(controller.getName(model))).toBe("Marker [4%] (1)");
    });

    it("passes the corruption to the percentage formatter", () => {
      const model = { metadata: { name: "marker", label: "Marker", val: 1 } };

      renderLabel(controller.getName(model));

      expect(game.toDisplayPercentage).toHaveBeenCalledWith(0.5, 0, true);
    });

    it("falls through to the base label for an unbuilt marker", () => {
      const model = { metadata: { name: "marker", label: "Marker", val: 0 } };

      const name = renderLabel(controller.getName(model));

      expect(name).toContain("Marker");
      expect(name).not.toContain("[");
    });

    it("falls through for a row whose val is undefined", () => {
      const model = { metadata: { name: "ivoryTower", label: "Ivory Tower" } };

      const name = renderLabel(controller.getName(model));

      expect(name).toContain("Ivory Tower");
      expect(name).not.toContain("[");
    });
  });

  describe("getPrices", () => {
    const row = {
      name: "unicornTomb",
      label: "Unicorn Tomb",
      val: 0,
      priceRatio: 1,
      prices: [
        { name: "ivory", val: 500 },
        { name: "tears", val: 5 },
      ],
    };
    const model = { metadata: row };

    it("charges the base prices with no effects", () => {
      expect(controller.getPrices(model)).toEqual([
        { name: "ivory", val: 500 },
        { name: "tears", val: 5 },
      ]);
    });

    it("applies the ivory-only price ratio to ivory alone", () => {
      game.getEffect = jest.fn((name) =>
        name === "zigguratIvoryPriceRatio" ? 0.5 : 0,
      );
      // The ratio is raised to the level, so it only bites from the second
      // purchase onwards; at val 0 Math.pow(ratio, 0) cancels it out.
      const secondLevel = { metadata: { ...row, val: 1 } };

      const prices = controller.getPrices(secondLevel);

      expect(prices[0]).toEqual({ name: "ivory", val: 750 });
      expect(prices[1]).toEqual({ name: "tears", val: 5 });
    });

    it("scales only the resource that has its own cost reduction", () => {
      game.getEffect = jest.fn((name) =>
        name === "tearsCostReduction" ? 0.2 : 0,
      );

      const prices = controller.getPrices(model);

      expect(prices[0]).toEqual({ name: "ivory", val: 500 });
      expect(prices[1]).toEqual({ name: "tears", val: 4 });
    });

    it("scales every price by the row's own cost reduction", () => {
      game.getEffect = jest.fn((name) =>
        name === "unicornTombCostReduction" ? 0.1 : 0,
      );

      const prices = controller.getPrices(model);

      expect(prices[0].val).toBeCloseTo(450);
      expect(prices[1].val).toBeCloseTo(4.5);
    });

    it("compounds the price ratio once per level built", () => {
      const levelTwo = { metadata: { ...row, val: 2, priceRatio: 1.15 } };

      const prices = controller.getPrices(levelTwo);

      expect(prices[0].val).toBeCloseTo(500 * 1.15 ** 2);
      expect(prices[1].val).toBeCloseTo(5 * 1.15 ** 2);
    });
  });

  describe("build", () => {
    function buildWithCounter(counter) {
      jest
        .spyOn(BuildingStackableBtnController.prototype, "build")
        .mockReturnValue(counter);
      const undoEvents = captureUndoEvents(game);
      const model = {
        metadata: { name: "unicornTomb", label: "Unicorn Tomb" },
      };

      controller.build(model, counter);

      return undoEvents;
    }

    it("registers a buildZU undo event naming the row", () => {
      const undoEvents = buildWithCounter(3);

      expect(undoEvents).toHaveLength(1);
      expect(undoEvents[0][0]).toBe(game.religion.id);
      expect(undoEvents[0][1]).toEqual({
        action: "buildZU",
        metaId: "unicornTomb",
        val: 3,
      });
    });

    it("labels the undo event with the row label and the count", () => {
      const undoEvents = buildWithCounter(3);

      expect(undoHasLabel(undoEvents, "Unicorn Tomb")).toBe(true);
    });

    it("skips the undo event when nothing was built", () => {
      expect(buildWithCounter(0)).toHaveLength(0);
    });
  });
});
