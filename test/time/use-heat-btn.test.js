// Unit tests for classes.ui.time.UseHeatBtn — the view behind the use-heat
// button on the chronoforge, which renders the "use all" link plus an
// optional custom-quantity link and keeps both in sync with the model.
import { classes, com } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";
import {
  installButtonViewStubs,
  renderButtonView,
} from "../helpers/button-view";

function useHeatBtnHarness({ customQuantity = null } = {}) {
  return renderButtonView(
    classes.ui.time.UseHeatBtn,
    classes.ui.time.UseHeatBtnController,
    { prices: [] },
    {
      beforeFetch: (controller, game) => {
        game.time = {
          isAccelerated: false,
          getCFU: jest.fn(() => ({ heat: 500 })),
          heat: 0,
        };
        // The button is visible once the tachyonModerator upgrade is owned:
        game.workshop.get = jest.fn(() => ({ researched: true }));
        if (customQuantity !== null) {
          // A shatterYearBoost effect makes the controller emit customLink:
          game.getEffect = jest.fn((effect) =>
            effect === "shatterYearBoost" ? customQuantity : 0,
          );
        }
      },
    },
  );
}

describe("classes.ui.time.UseHeatBtn", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installButtonViewStubs();
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.time.UseHeatBtn");
  });

  it("inherits from ButtonModern", () => {
    const { button } = useHeatBtnHarness();
    expect(button).toBeInstanceOf(com.nuclearunicorn.game.ui.ButtonModern);
  });

  describe("renderLinks", () => {
    it("renders the use-all link tagged as the rightmost", () => {
      const { button, model } = useHeatBtnHarness();

      expect(button.useAllLink).toBeDefined();
      expect(button.useAllLink.link.textContent).toBe(model.useAllLink.title);
      expect(button.useAllLink.link.classList.contains("rightestLink")).toBe(
        true,
      );
    });

    it("renders the custom link when the model provides one", () => {
      const { button, model } = useHeatBtnHarness({ customQuantity: 25 });

      expect(model.customLink).toBeDefined();
      expect(button.custom).toBeDefined();
      expect(button.custom.link.textContent).toBe(model.customLink.title);
    });

    it("renders no custom link when the model has none", () => {
      const { button } = useHeatBtnHarness();

      expect(button.custom).toBeUndefined();
    });
  });

  describe("update", () => {
    it("recreates the use-all link when the model title changes", () => {
      const { button, model } = useHeatBtnHarness();
      const originalLink = button.useAllLink.link;
      model.useAllLink.title = "x999";

      button.update();

      // The old link is destroyed and a new one created (the handler changes
      // with the quantity, so updateLink is not enough):
      expect(button.useAllLink.link).not.toBe(originalLink);
      expect(button.useAllLink.link.textContent).toBe("x999");
      expect(button.useAllLink.link.classList.contains("rightestLink")).toBe(
        true,
      );
    });

    it("keeps the use-all link when the title is unchanged", () => {
      const { button } = useHeatBtnHarness();
      const originalLink = button.useAllLink.link;

      button.update();

      expect(button.useAllLink.link).toBe(originalLink);
    });

    it("hides and shows the use-all link following model visibility", () => {
      const { button, model } = useHeatBtnHarness();
      model.useAllLink.visible = false;

      button.update();
      expect(button.useAllLink.link.style.display).toBe("none");

      model.useAllLink.visible = true;
      button.update();
      expect(button.useAllLink.link.style.display).toBe("");
    });

    it("creates the custom link when one appears after render", () => {
      const { button, model } = useHeatBtnHarness();
      model.customLink = {
        title: "x25",
        visible: true,
        handler: () => {},
      };

      button.update();

      expect(button.custom).toBeDefined();
      expect(button.custom.link.textContent).toBe("x25");
    });

    it("destroys the custom link when it disappears from the model", () => {
      const { button } = useHeatBtnHarness({ customQuantity: 25 });

      expect(button.custom).toBeDefined();

      button.model.customLink = undefined;
      button.update();

      expect(button.custom).toBeUndefined();
    });

    it("recreates the custom link when its title changes", () => {
      const { button, model } = useHeatBtnHarness({ customQuantity: 25 });
      const originalLink = button.custom.link;

      model.customLink.title = "x30";
      button.update();

      expect(button.custom.link).not.toBe(originalLink);
      expect(button.custom.link.textContent).toBe("x30");
    });

    it("hides and shows the custom link following model visibility", () => {
      const { button, model } = useHeatBtnHarness({ customQuantity: 25 });
      model.customLink.visible = false;

      button.update();
      expect(button.custom.link.style.display).toBe("none");

      model.customLink.visible = true;
      button.update();
      expect(button.custom.link.style.display).toBe("");
    });
  });
});
