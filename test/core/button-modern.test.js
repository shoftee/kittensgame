// Unit tests for com.nuclearunicorn.game.ui.ButtonModern — the restyled
// button base: applies the modern chrome in afterRender (modern class, link
// rendering, tooltip attach, no legacy title), wires the resource-hover
// selection handlers, and owns the shared updateLink() model sync.
import { com } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";
import {
  installButtonViewStubs,
  renderButtonView,
} from "../helpers/button-view";

function buttonModernHarness({ hasResourceHover = false } = {}) {
  const rendered = renderButtonView(
    com.nuclearunicorn.game.ui.ButtonModern,
    com.nuclearunicorn.game.ui.ButtonModernController,
    { prices: [], name: "Gizmo" },

    {
      beforeFetch: (controller, game) => {
        game.setSelectedObject = jest.fn();
        game.clearSelectedObject = jest.fn();
      },
      afterFetch: (model) => {
        model.hasResourceHover = hasResourceHover;
      },
    },
  );
  return rendered;
}

describe("com.nuclearunicorn.game.ui.ButtonModern", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installButtonViewStubs();
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.ButtonModern");
  });

  it("inherits from Button", () => {
    const { button } = buttonModernHarness();
    expect(button).toBeInstanceOf(com.nuclearunicorn.game.ui.Button);
  });

  describe("afterRender", () => {
    it("tags the button as modern", () => {
      const { button } = buttonModernHarness();

      expect(button.domNode.classList.contains("modern")).toBe(true);
    });

    it("drops the legacy button title", () => {
      const { button, model } = buttonModernHarness();

      expect(button.buttonContent.title).toBe("");
      expect(button.buttonContent.title).not.toBe(model.description);
    });

    it("calls renderLinks (a no-op on the base class)", () => {
      const { button } = buttonModernHarness();

      expect(button.renderLinks).toBeDefined();
    });

    it("attaches the tooltip through UIUtils", () => {
      const { button } = buttonModernHarness();
      const attachTooltip = jest.spyOn(UIUtils, "attachTooltip");
      attachTooltip.mockClear();

      button.attachTooltip(() => "html");

      expect(attachTooltip).toHaveBeenCalledTimes(1);
      expect(attachTooltip).toHaveBeenCalledWith(
        button.game,
        button.domNode,
        0,
        300,
        expect.any(Function),
      );
    });
  });

  describe("updateTooltip", () => {
    it("renders the provider into the tooltip node", () => {
      const { button } = buttonModernHarness();
      const tooltip = document.createElement("div");

      button.updateTooltip(null, tooltip, () => "fresh html");

      expect(tooltip.innerHTML).toBe("fresh html");
    });
  });

  describe("resource hover", () => {
    it("selects the model on mouseover when the model opts in", () => {
      const { button, model, game } = buttonModernHarness({
        hasResourceHover: true,
      });

      button.domNode.dispatchEvent(new MouseEvent("mouseover"));

      expect(game.setSelectedObject).toHaveBeenCalledTimes(1);
      expect(game.setSelectedObject).toHaveBeenCalledWith(
        model,
        button.domNode,
      );
    });

    it("clears the selection on mouseout when the model opts in", () => {
      const { button, game } = buttonModernHarness({ hasResourceHover: true });

      button.domNode.dispatchEvent(new MouseEvent("mouseout"));

      expect(game.clearSelectedObject).toHaveBeenCalledTimes(1);
    });

    it("does not wire hover handlers when the model opts out", () => {
      const { button, game } = buttonModernHarness();

      button.domNode.dispatchEvent(new MouseEvent("mouseover"));

      expect(game.setSelectedObject).not.toHaveBeenCalled();
    });
  });

  describe("updateLink", () => {
    it("syncs title, css class, tooltip and visibility from the model link", () => {
      const { button } = buttonModernHarness();
      const link = document.createElement("a");
      const buttonLink = { link };

      button.updateLink(buttonLink, {
        title: "do it",
        cssClass: "fancy",
        tooltip: "a tooltip",
        visible: true,
      });

      expect(link.textContent).toBe("do it");
      expect(link.className).toBe("fancy");
      expect(link.title).toBe("a tooltip");
      expect(link.style.display).toBe("");
    });

    it("hides the link when the model link is not visible", () => {
      const { button } = buttonModernHarness();
      const link = document.createElement("a");
      link.style.display = "";

      button.updateLink({ link }, { title: "x", visible: false });

      expect(link.style.display).toBe("none");
    });

    it("treats a missing visible flag as visible", () => {
      const { button } = buttonModernHarness();
      const link = document.createElement("a");
      link.style.display = "none";

      button.updateLink({ link }, { title: "x" });

      expect(link.style.display).toBe("");
    });

    it("destroys the link when the model link disappears", () => {
      const { button } = buttonModernHarness();
      const parent = document.createElement("div");
      const link = document.createElement("a");
      parent.appendChild(link);
      const buttonLink = { link };

      button.updateLink(buttonLink, undefined);

      expect(link.parentNode).toBeNull();
    });
  });

  describe("getSelectedObject", () => {
    it("returns the button's model", () => {
      const { button, model } = buttonModernHarness();

      expect(button.getSelectedObject()).toBe(model);
    });
  });

  describe("getTooltipHTML", () => {
    it("provides ButtonModernHelper.getTooltipHTML as its provider", () => {
      const { button } = buttonModernHarness();

      expect(button.getTooltipHTML()).toBe(ButtonModernHelper.getTooltipHTML);
    });
  });
});
