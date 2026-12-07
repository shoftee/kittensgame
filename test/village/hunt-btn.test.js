// Unit tests for classes.village.ui.HuntBtn — the view behind the hunt button,
// which renders and keeps the fifth/half/all squad links in sync with the model.
import { classes, com } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";
import {
  installButtonViewStubs,
  renderButtonView,
} from "../helpers/button-view";

function renderedHuntBtn(linkOverrides = {}) {
  return renderButtonView(
    classes.village.ui.HuntBtn,
    classes.village.ui.HuntButtonController,
    { prices: [] },
    {
      afterFetch: (model) => {
        for (const [key, value] of Object.entries(linkOverrides)) {
          Object.assign(model[key], value);
        }
      },
    },
  );
}

describe("classes.village.ui.HuntBtn", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installButtonViewStubs();
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.village.ui.HuntBtn");
  });

  it("inherits from ButtonModern", () => {
    const { button } = renderedHuntBtn();
    expect(button).toBeInstanceOf(com.nuclearunicorn.game.ui.ButtonModern);
  });

  describe("renderLinks", () => {
    it("renders all three hunt links into the button content", () => {
      const { button, model } = renderedHuntBtn();

      expect(button.huntFifthHref.link.textContent).toBe(model.fifthLink.title);
      expect(button.huntHalfHref.link.textContent).toBe(model.halfLink.title);
      expect(button.huntAllHref.link.textContent).toBe(model.allLink.title);
      // Each link sits in its own wrapper div inside buttonContent:
      expect(button.buttonContent.contains(button.huntFifthHref.link)).toBe(
        true,
      );
    });

    it("orders the links all, half, fifth as siblings in the content", () => {
      const { button } = renderedHuntBtn();

      // Links live in per-link wrappers under buttonContent; order is over ALL
      // descendants in DOM order:
      const children = [...button.buttonContent.querySelectorAll("a")];
      const allIdx = children.indexOf(button.huntAllHref.link);
      const halfIdx = children.indexOf(button.huntHalfHref.link);
      const fifthIdx = children.indexOf(button.huntFifthHref.link);

      expect(allIdx).toBeLessThan(halfIdx);
      expect(halfIdx).toBeLessThan(fifthIdx);
    });
  });

  describe("update", () => {
    it("syncs link text with a changed model title", () => {
      const { button, model } = renderedHuntBtn();
      model.fifthLink.title = "x99";

      button.update();

      expect(button.huntFifthHref.link.textContent).toBe("x99");
    });

    it("hides a link whose model visibility turned off", () => {
      const { button, model } = renderedHuntBtn();
      model.halfLink.visible = false;

      button.update();

      expect(button.huntHalfHref.link.style.display).toBe("none");
    });

    it("shows a link whose model visibility turned on", () => {
      const { button, model } = renderedHuntBtn({
        halfLink: { visible: false },
      });

      button.update();
      expect(button.huntHalfHref.link.style.display).toBe("none");

      model.halfLink.visible = true;
      button.update();
      expect(button.huntHalfHref.link.style.display).toBe("");
    });
  });
});
