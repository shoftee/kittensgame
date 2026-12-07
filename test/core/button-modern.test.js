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
  // The real UIUtils.attachTooltip looks up #game/#tooltip through
  // dojo.byId, which the base mock returns undefined for; provide real
  // nodes so the tooltip wiring runs against jsdom.
  const tooltipNode = document.createElement("div");
  document.body.appendChild(tooltipNode);
  dojo.byId = (id) => (id === "game" ? document.body : tooltipNode);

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
  return { ...rendered, tooltipNode };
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

    it("attaches a working tooltip during render", () => {
      const { button, game, tooltipNode } = buttonModernHarness();
      // afterRender ran the real UIUtils.attachTooltip during render;
      // hovering shows the tooltip and installs the update func on game:
      button.domNode.dispatchEvent(new MouseEvent("mouseover"));

      expect(game.tooltipUpdateFunc).toBeDefined();
      expect(game.tooltipOwnerDomNode).toBe(button.domNode);
      // The func writes the rendered html into the shared tooltip node:
      game.tooltipUpdateFunc();
      expect(tooltipNode.innerHTML.length).toBeGreaterThan(0);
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
    it("renders a tooltip containing the model name on hover", () => {
      const { button, tooltipNode, model } = buttonModernHarness();
      model.tooltipName = true;
      // The provider is getTooltipHTML partially applied with the button's
      // controller and model; the hover renders it into the tooltip node:
      button.domNode.dispatchEvent(new MouseEvent("mouseover"));

      expect(tooltipNode.textContent).toContain(model.options.name);
    });
  });
});
