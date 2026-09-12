// Unit tests for com.nuclearunicorn.game.ui.Button — the base game button:
// option/model plumbing, the DOM render chain, enable/visible sync on
// update(), the buy click path, and the legacy prices tooltip.
import { com } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";
import {
  installButtonViewStubs,
  renderButtonView,
} from "../helpers/button-view";
import UIUtils from "../../src/ui-utils";

function buttonHarness({
  enabled = true,
  visible = true,
  afterFetch = null,
} = {}) {
  return renderButtonView(
    com.nuclearunicorn.game.ui.Button,
    com.nuclearunicorn.game.ui.ButtonController,
    { prices: [] },
    {
      beforeFetch: (controller, game) => {
        game.isReadOnly = jest.fn(() => false);
      },
      afterFetch: (model) => {
        model.enabled = enabled;
        model.visible = visible;
        if (afterFetch) {
          afterFetch(model);
        }
      },
    },
  );
}

describe("com.nuclearunicorn.game.ui.Button", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installButtonViewStubs();
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.Button");
  });

  describe("setOpts", () => {
    it("stores the raw options and the controller", () => {
      const { button, controller } = buttonHarness();

      expect(button.controller).toBe(controller);
      expect(button.opts.prices).toEqual([]);
    });

    it("refuses to construct without a controller", () => {
      const game = { isReadOnly: jest.fn(() => false) };

      expect(
        () =>
          new com.nuclearunicorn.game.ui.Button(
            { id: "orphan", controller: null },
            game,
          ),
      ).toThrow("Controller must be defined for the button");
    });
  });

  describe("render", () => {
    it("creates the DOM structure with classes, title and content", () => {
      const { button, container } = buttonHarness({
        afterFetch: (m) => {
          m.description = "hut tooltip";
        },
      });

      expect(button.domNode).toBeDefined();
      expect(button.domNode.className).toBe("btn nosel");
      expect(button.domNode.getAttribute("aria-description")).toBe(
        "hut tooltip",
      );
      expect(container.contains(button.domNode)).toBe(true);
      expect(button.buttonContent.className).toBe("btnContent");
      expect(button.buttonContent.title).toBe("hut tooltip");
      expect(button.container).toBe(container);
    });

    it("marks a disabled model with the disabled class", () => {
      const { button } = buttonHarness({ enabled: false });

      expect(button.domNode.className).toContain("disabled");
    });

    it("renders an invisible model with display:none", () => {
      const { button } = buttonHarness({ visible: false });

      expect(button.domNode.style.display).toBe("none");
    });

    it("centers a two-row button with auto margins", () => {
      const { button } = renderButtonView(
        com.nuclearunicorn.game.ui.Button,
        com.nuclearunicorn.game.ui.ButtonController,
        { prices: [] },
        {
          beforeFetch: (controller, game) => {
            game.isReadOnly = jest.fn(() => false);
          },
          afterFetch: (model) => {
            model.twoRow = true;
          },
        },
      );

      expect(button.domNode.style.marginLeft).toBe("auto");
      expect(button.domNode.style.marginRight).toBe("auto");
    });

    it("wraps sub-buttons in a hidden parent while read-only", () => {
      const { button, game } = buttonHarness();

      game.isReadOnly = jest.fn(() => true);
      const content = button.getButtonContent();

      expect(content.style.display).toBe("none");
    });
  });

  describe("update", () => {
    it("re-fetches the model and syncs the title", () => {
      const { button, controller, model } = buttonHarness();
      jest.spyOn(controller, "fetchModel").mockReturnValue({
        ...model,
        name: "renamed button",
      });

      button.update();

      expect(controller.fetchModel).toHaveBeenCalled();
      expect(button.buttonTitle.innerHTML).toBe("renamed button");
    });

    it("keeps the title element when the name is unchanged", () => {
      const { button } = buttonHarness();
      const originalTitle = button.buttonTitle;

      button.update();

      // update() reuses the same title node instead of recreating it:
      expect(button.buttonTitle).toBe(originalTitle);
    });

    it("applies the disabled class when the model becomes disabled", () => {
      const { button } = buttonHarness();

      expect(button.domNode.className).not.toContain("disabled");
      button.model.enabled = false;

      button.update();

      expect(button.domNode.classList.contains("disabled")).toBe(true);
    });

    it("drops the disabled and limited classes when enabled again", () => {
      const { button } = buttonHarness({ enabled: false });
      button.model.resourceIsLimited = true;
      button.update();

      expect(button.domNode.classList.contains("disabled")).toBe(true);
      expect(button.domNode.classList.contains("limited")).toBe(true);

      button.model.enabled = true;
      button.model.resourceIsLimited = false;
      button.update();

      expect(button.domNode.classList.contains("disabled")).toBe(false);
      expect(button.domNode.classList.contains("limited")).toBe(false);
    });

    it("hides and shows the button following model visibility", () => {
      const { button } = buttonHarness();

      button.model.visible = false;
      button.update();
      expect(button.domNode.style.display).toBe("none");

      button.model.visible = true;
      button.update();
      expect(button.domNode.style.display).toBe("block");
    });
  });

  describe("onClick", () => {
    it("buys through the controller and updates on success", () => {
      const { button, controller } = buttonHarness();
      jest.spyOn(controller, "buyItem").mockReturnValue({ itemBought: true });
      const updateSpy = jest.spyOn(button, "update");

      button.onClick({});

      expect(controller.buyItem).toHaveBeenCalledTimes(1);
      expect(updateSpy).toHaveBeenCalled();
    });

    it("skips the update when the buy was refused", () => {
      const { button, controller } = buttonHarness();
      jest
        .spyOn(controller, "buyItem")
        .mockReturnValue({ itemBought: false, reason: "cannot-afford" });
      const updateSpy = jest.spyOn(button, "update");

      button.onClick({});

      expect(updateSpy).not.toHaveBeenCalled();
    });

    it("refuses clicks while the game is read-only", () => {
      const { button, game, controller } = buttonHarness();
      game.isReadOnly = jest.fn(() => true);
      jest.spyOn(controller, "buyItem");

      button.onClick({});

      expect(controller.buyItem).not.toHaveBeenCalled();
    });

    it("routes an Enter keypress through onClick", () => {
      const { button } = buttonHarness();
      const clickSpy = jest
        .spyOn(button, "onClick")
        .mockImplementation(() => {});

      button.onKeyPress({ key: "Enter" });

      expect(clickSpy).toHaveBeenCalledTimes(1);
    });

    it("ignores keypresses other than Enter", () => {
      const { button } = buttonHarness();
      const clickSpy = jest
        .spyOn(button, "onClick")
        .mockImplementation(() => {});

      button.onKeyPress({ key: "a" });

      expect(clickSpy).not.toHaveBeenCalled();
    });
  });

  describe("addLink", () => {
    it("updates the button when the handler reports a result", () => {
      const { button } = buttonHarness();
      const updateSpy = jest.spyOn(button, "update");

      const link = button.addLink({
        title: "off",
        // addLink invokes the handler as (event, doneCallback):
        handler: function (_event, done) {
          done(true);
        },
      });
      link.link.dispatchEvent(new MouseEvent("click", { bubbles: true }));

      expect(updateSpy).toHaveBeenCalled();
    });

    it("skips the update when the handler reports no result", () => {
      const { button } = buttonHarness();

      const link = button.addLink({
        title: "off",
        handler: function (_event, done) {
          done(false);
        },
      });
      const updateSpy = jest.spyOn(button, "update");
      link.link.dispatchEvent(new MouseEvent("click", { bubbles: true }));

      expect(updateSpy).not.toHaveBeenCalled();
    });

    it("creates the link element, wires the handler and places it", () => {
      const { button, model, controller } = buttonHarness();
      controller.off = jest.fn();

      const link = button.addLink({
        title: "take off",
        handler: function () {
          this.controller.off(this.model);
        },
      });

      expect(link.link.tagName).toBe("A");
      expect(link.link.textContent).toBe("take off");
      // Titles longer than 4 chars get the small class:
      expect(link.link.className).toContain("small");

      link.link.dispatchEvent(new MouseEvent("click", { bubbles: true }));

      expect(controller.off).toHaveBeenCalledWith(model);
    });

    it("skips the small class for short titles", () => {
      const { button } = buttonHarness();

      const link = button.addLink({ title: "+", handler: function () {} });

      expect(link.link.className).toBe("");
    });

    it("blocks the handler while the game is read-only", () => {
      const { button, game, controller } = buttonHarness();
      controller.off = jest.fn();
      game.isReadOnly = jest.fn(() => true);

      const link = button.addLink({
        title: "off",
        handler: function () {
          this.controller.off(this.model);
        },
      });
      link.link.dispatchEvent(new MouseEvent("click", { bubbles: true }));

      expect(controller.off).not.toHaveBeenCalled();
    });

    it("attaches a link tooltip through UIUtils when given a provider", () => {
      const { button } = buttonHarness();
      const attachTooltip = jest.spyOn(UIUtils, "attachTooltip").mockClear();
      const provider = () => "link tooltip";

      const link = button.addLink(
        { title: "off", handler: function () {} },
        provider,
      );

      expect(link.linkHandler).toBeDefined();
      expect(attachTooltip).toHaveBeenCalledTimes(1);
      expect(attachTooltip).toHaveBeenCalledWith(
        button.game,
        link.link,
        0,
        300,
        provider,
      );
    });
  });

  describe("addLinkList", () => {
    it("builds the dropdown map and routes clicks through the handlers", () => {
      const { button, model, controller } = buttonHarness();
      controller.off = jest.fn();
      controller.offAll = jest.fn();

      const list = button.addLinkList([
        {
          id: "off1",
          title: "-",
          handler: function () {
            this.controller.off(this.model);
          },
        },
        {
          id: "offAll",
          title: "-all",
          handler: function () {
            this.controller.offAll(this.model);
          },
        },
      ]);

      expect(list.off1).toBeDefined();
      expect(list.offAll).toBeDefined();

      list.off1.link.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      expect(controller.off).toHaveBeenCalledWith(model);

      list.offAll.link.dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      );
      expect(controller.offAll).toHaveBeenCalledWith(model);
    });

    it("shows the dropdown on hover and hides it on mouseout", () => {
      const { button } = buttonHarness();

      const list = button.addLinkList([
        {
          id: "off1",
          title: "-",
          handler: function () {},
        },
        {
          id: "offAll",
          title: "-all",
          handler: function () {},
        },
      ]);

      // The dropdown tooltip div is the only .linkContent child:
      const linksDiv = list.off1.link.parentElement;
      const dropdown = linksDiv.querySelector(".linkContent");

      linksDiv.dispatchEvent(new MouseEvent("mouseover"));
      expect(dropdown.style.display).toBe("block");

      linksDiv.dispatchEvent(new MouseEvent("mouseout"));
      expect(dropdown.style.display).toBe("none");
    });
  });

  describe("animate", () => {
    it("pulses the button node opacity through jQuery", async () => {
      const { button } = buttonHarness();

      button.animate();

      await new Promise((resolve) => setTimeout(resolve, 200));
      expect(button.domNode.style.opacity).toBe("1");
    });
  });

  describe("afterRender", () => {
    it("creates the legacy prices tooltip for a priced model", () => {
      const { button } = renderButtonView(
        com.nuclearunicorn.game.ui.Button,
        com.nuclearunicorn.game.ui.ButtonController,
        {
          prices: [
            { name: "wood", title: "Wood", displayValue: "100", val: 100 },
          ],
        },
        {
          beforeFetch: (controller, game) => {
            game.isReadOnly = jest.fn(() => false);
          },
        },
      );

      expect(button.tooltip).toBeDefined();
      expect(button.tooltipPricesNodes).toHaveLength(1);
      expect(button.tooltip.style.display).toBe("none");
    });

    it("creates no tooltip for an unpriced model", () => {
      const { button } = buttonHarness();

      expect(button.tooltip).toBeUndefined();
    });

    it("shows the prices tooltip on hover and hides it on mouseout", () => {
      const { button } = renderButtonView(
        com.nuclearunicorn.game.ui.Button,
        com.nuclearunicorn.game.ui.ButtonController,
        {
          prices: [
            { name: "wood", title: "Wood", displayValue: "100", val: 100 },
          ],
        },
        {
          beforeFetch: (controller, game) => {
            game.isReadOnly = jest.fn(() => false);
          },
        },
      );

      button.domNode.dispatchEvent(new MouseEvent("mouseover"));
      expect(button.tooltip.style.display).toBe("");

      button.domNode.dispatchEvent(new MouseEvent("mouseout"));
      expect(button.tooltip.style.display).toBe("none");
    });
  });
});
