// Unit tests for ButtonController.
import { com } from "@/test/helpers/namespaces";
import { createFakeGame } from "@/test/helpers/fake-game";
import { renderLabel } from "@/test/helpers/render-label";
import { ButtonController } from "@/src/components/ButtonController";

describe("ButtonController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    controller = new ButtonController(game);
  });

  it("has no classic dotted path", () => {
    expect(typeof ButtonController).toBe("function");
    expect(com.nuclearunicorn.game.ui.ButtonController).toBeUndefined();
  });

  describe("getName", () => {
    it("wraps model.options.name in a label when controllerOpts.getName is undefined", () => {
      const model = { options: { name: "Test Button" } };
      const name = renderLabel(controller.getName(model));
      expect(name).toBe(
        '<div class="label"><span class="label-content">Test Button</span></div>',
      );
    });

    it("returns controllerOpts.getName result when defined", () => {
      const namedController = new ButtonController(game, {
        getName: () => "Custom Name",
      });
      const model = { options: { name: "Test Button" } };
      const name = namedController.getName(model);
      expect(name).toBe("Custom Name");
    });
  });

  describe("getDescription", () => {
    it("returns model.options.description", () => {
      const model = { options: { description: "A test button" } };
      const description = controller.getDescription(model);
      expect(description).toBe("A test button");
    });
  });

  describe("getType", () => {
    it("returns model.options.type", () => {
      const model = { options: { type: "test" } };
      const type = controller.getType(model);
      expect(type).toBe("test");
    });
  });

  describe("getPrices", () => {
    it("returns model.options.prices when defined", () => {
      const model = { options: { prices: [{ name: "wood", val: 10 }] } };
      const prices = controller.getPrices(model);
      expect(prices).toEqual([{ name: "wood", val: 10 }]);
    });

    it("returns empty array when model.options.prices is undefined", () => {
      const model = { options: {} };
      const prices = controller.getPrices(model);
      expect(prices).toEqual([]);
    });

    it("returns empty array when model.options.prices is null", () => {
      const model = { options: { prices: null } };
      const prices = controller.getPrices(model);
      expect(prices).toEqual([]);
    });
  });

  describe("hasResources", () => {
    it("returns true when the stock covers every price line", () => {
      const model = { options: { prices: [{ name: "wood", val: 100 }] } };
      expect(controller.hasResources(model)).toBe(true);
    });

    it("returns false when a price line exceeds the stock", () => {
      const model = {
        options: {
          prices: [
            { name: "wood", val: 10 },
            { name: "minerals", val: 101 },
          ],
        },
      };
      expect(controller.hasResources(model)).toBe(false);
    });

    it("checks the model's fetched prices", () => {
      const model = {
        options: { prices: [{ name: "wood", val: 10 }] },
        prices: [{ name: "wood", val: 500 }],
      };
      expect(controller.hasResources(model)).toBe(false);
    });

    it("checks affordability through fulfillment", () => {
      const model = { options: { prices: [{ name: "wood", val: 10 }] } };
      const isAffordable = jest.spyOn(game.fulfillment, "isAffordable");
      controller.hasResources(model);
      expect(isAffordable).toHaveBeenCalledWith([{ name: "wood", val: 10 }]);
    });
  });

  describe("updateEnabled", () => {
    it("sets model.enabled based on hasResources", () => {
      const model = { options: { prices: [{ name: "wood", val: 10 }] } };
      jest.spyOn(controller, "hasResources").mockReturnValue(true);
      controller.updateEnabled(model);
      expect(model.enabled).toBe(true);
    });

    it("sets highlightUnavailable based on game.opts", () => {
      const model = { options: { prices: [{ name: "wood", val: 10 }] } };
      game.opts.highlightUnavailable = true;
      jest.spyOn(controller, "hasResources").mockReturnValue(false);
      controller.updateEnabled(model);
      expect(model.highlightUnavailable).toBe(true);
    });

    it("leaves resourceIsLimited false for buttons without a recipe", () => {
      game.opts.highlightUnavailable = true;
      const model = { prices: [{ name: "wood", val: 10 }] };
      jest.spyOn(controller, "hasResources").mockReturnValue(false);

      controller.updateEnabled(model);

      expect(model.resourceIsLimited).toBe(false);
    });

    it("reads storageLimited from persisted state for a tracked recipe", () => {
      game.opts.highlightUnavailable = true;
      jest.spyOn(controller, "getRecipeKey").mockReturnValue("upg:saw");
      game.fulfillment.get = jest.fn(() => ({ storageLimited: true }));
      const model = { prices: [{ name: "wood", val: 10 }] };
      jest.spyOn(controller, "hasResources").mockReturnValue(false);

      controller.updateEnabled(model);

      expect(model.resourceIsLimited).toBe(true);
      expect(game.fulfillment.get).toHaveBeenCalledWith("upg:saw");
    });

    it("leaves resourceIsLimited unset when highlightUnavailable is off", () => {
      game.opts.highlightUnavailable = false;
      const model = { prices: [{ name: "wood", val: 10 }] };
      jest.spyOn(controller, "hasResources").mockReturnValue(false);

      controller.updateEnabled(model);

      expect(model.resourceIsLimited).toBeUndefined();
    });
  });

  describe("updateVisible", () => {
    it("does nothing by default", () => {
      const model = { options: { race: { name: "lizards" } }, visible: false };
      controller.updateVisible(model);
      expect(model.visible).toBe(false); // unchanged
    });
  });

  describe("defaults", () => {
    it("sets hasResourceHover to false", () => {
      expect(controller.defaults().hasResourceHover).toBe(false);
    });
  });

  describe("getLinks", () => {
    it("returns no links by default", () => {
      expect(controller.getLinks({})).toEqual([]);
    });
  });
});
