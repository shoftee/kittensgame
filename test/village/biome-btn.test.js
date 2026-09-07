// Unit tests for classes.ui.village.BiomeBtn — the view behind the map's
// biome buttons: renders the -/+ toggle link lists for a togglable biome and
// keeps the enabled/bldEnabled styling in sync with the biome metadata.
import { classes, com } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";
import {
  installButtonViewStubs,
  renderButtonView,
} from "../helpers/button-view";

function biomeBtnHarness({ biome = null, afterFetch = null } = {}) {
  const metadata = {
    name: "forest",
    val: 0,
    on: 0,
    unlocked: true,
    ...biome,
  };
  return renderButtonView(
    classes.ui.village.BiomeBtn,
    classes.ui.village.BiomeBtnController,
    { id: "forest", name: "forest", prices: [] },
    {
      beforeFetch: (controller, game) => {
        game.village.getBiome = jest.fn(() => metadata);
        game.village.map = {
          energy: 10,
          squad: { hp: 100 },
          getMaxHP: jest.fn(() => 100),
          toLevel: jest.fn(() => 100),
          currentBiome: "forest",
          lastBiome: null,
          updateEffectCached: jest.fn(),
        };
      },
      afterFetch: afterFetch
        ? (model) => {
            afterFetch(model);
          }
        : undefined,
    },
  );
}

describe("classes.ui.village.BiomeBtn", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installButtonViewStubs();
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.village.BiomeBtn");
  });

  it("inherits from ButtonModern", () => {
    const { button } = biomeBtnHarness();
    expect(button).toBeInstanceOf(com.nuclearunicorn.game.ui.ButtonModern);
  });

  describe("renderLinks", () => {
    it("renders the -/+ toggle link lists for the togglable biome", () => {
      const { button } = biomeBtnHarness();

      expect(button.remove.off1).toBeDefined();
      expect(button.remove.offAll).toBeDefined();
      expect(button.add.add1).toBeDefined();
      expect(button.add.addAll).toBeDefined();
    });

    it("renders no toggle link lists for a non-togglable model", () => {
      const { button } = biomeBtnHarness({
        afterFetch: (model) => {
          model.togglable = false;
        },
      });

      expect(button.remove).toBeUndefined();
      expect(button.add).toBeUndefined();
    });
  });

  describe("toggle link lists", () => {
    it.each([
      ["off1", "off", null],
      ["offAll", "offAll", null],
      ["add1", "on", null],
      ["addAll", "onAll", null],
    ])("routes a click on %s through the controller", (linkId, method) => {
      const { button, model, controller } = biomeBtnHarness();
      controller[method] = jest.fn();

      button[method === "off" || method === "offAll" ? "remove" : "add"][
        linkId
      ].link.dispatchEvent(new MouseEvent("click", { bubbles: true }));

      expect(controller[method]).toHaveBeenCalledWith(model);
    });
  });

  describe("getTooltipHTML", () => {
    it("builds the tooltip from the biome lore, description and fauna", () => {
      const { button, model } = biomeBtnHarness({
        biome: {
          description: "forest description",
          val: 3,
          lore: { 0: "young forest lore", 2: "old forest lore" },
          fauna: [{ title: "deer", hp: 10 }],
        },
        afterFetch: (m) => {
          m.tooltipName = true;
          m.description = "forest description";
        },
      });

      // The tooltip reads the game off model.options.controller (the harness
      // fetches the model before the view is constructed, so wire it here):
      model.options.controller = button.controller;

      const html = button.getTooltipHTML()(button.controller, model);

      expect(html).toContain("forest");
      expect(html).toContain("forest description");
      // The highest lore level at or below the biome's val wins:
      expect(html).toContain("old forest lore");
      expect(html).not.toContain("young forest lore");
      expect(html).toContain("deer");
      expect(html).toContain("10hp");
    });
  });

  describe("update", () => {
    it("is a safe no-op when called before the button is rendered", () => {
      const game = {
        village: {
          getBiome: jest.fn(() => ({ name: "forest", val: 0, on: 0 })),
          map: {
            energy: 10,
            squad: { hp: 100 },
            getMaxHP: jest.fn(() => 100),
          },
        },
        resPool: { hasRes: jest.fn(() => true) },
        opts: { highlightUnavailable: false },
        isReadOnly: jest.fn(() => false),
      };
      const controller = new classes.ui.village.BiomeBtnController(game);
      const button = new classes.ui.village.BiomeBtn(
        { id: "forest", controller },
        game,
      );

      expect(() => button.update()).not.toThrow();
    });

    it("skips the biome-dependent work when the model has no metadata", () => {
      const { button, model } = biomeBtnHarness();

      model.metadata = undefined;
      expect(() => button.update()).not.toThrow();
    });

    it("enables the +1 link only while the biome is not fully on", () => {
      const { button: partiallyOn } = biomeBtnHarness({
        biome: { val: 5, on: 3 },
      });
      const { button: fullyOn } = biomeBtnHarness({
        biome: { val: 5, on: 5 },
      });

      expect(partiallyOn.add.add1.link.classList.contains("enabled")).toBe(
        true,
      );
      expect(fullyOn.add.add1.link.classList.contains("enabled")).toBe(false);
    });

    it("treats a missing on count as zero when enabling the +1 link", () => {
      const { button } = biomeBtnHarness({ biome: { val: 5, on: undefined } });

      expect(button.add.add1.link.classList.contains("enabled")).toBe(true);
    });

    it("marks a biome with levels on as bldEnabled", () => {
      const { button } = biomeBtnHarness({ biome: { val: 5, on: 2 } });

      expect(button.domNode.classList.contains("bldEnabled")).toBe(true);
    });

    it("leaves a biome with no levels on unmarked", () => {
      const { button } = biomeBtnHarness({ biome: { val: 5, on: 0 } });

      expect(button.domNode.classList.contains("bldEnabled")).toBe(false);
    });
  });
});
