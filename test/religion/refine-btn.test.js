// Unit tests for classes.ui.religion.RefineBtn — the view behind the
// refine-tears button, which renders and keeps the x5/x25/x100 links in sync
// with the model.
import { classes, com } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";
import {
  installButtonViewStubs,
  renderButtonView,
} from "../helpers/button-view";

function refineBtnHarness(linkOverrides = {}) {
  return renderButtonView(
    classes.ui.religion.RefineBtn,
    classes.ui.religion.RefineTearsBtnController,
    { prices: [{ name: "tears", val: 10000 }] },
    {
      beforeFetch: (controller, game) => {
        // RefineTearsBtnController fetchModel builds links from the sorrow /
        // tears stores; stock both so all three links render:
        game.resPool.get = jest.fn((name) => ({
          name,
          title: name,
          value: name === "tears" ? 1000000 : 0,
          maxValue: name === "sorrow" ? 100 : 0,
          unlocked: true,
        }));
      },
      afterFetch: (model) => {
        for (const [key, value] of Object.entries(linkOverrides)) {
          Object.assign(model[key], value);
        }
      },
    },
  );
}

describe("classes.ui.religion.RefineBtn", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installButtonViewStubs();
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.religion.RefineBtn");
  });

  it("inherits from ButtonModern", () => {
    const { button } = refineBtnHarness();
    expect(button).toBeInstanceOf(com.nuclearunicorn.game.ui.ButtonModern);
  });

  describe("renderLinks", () => {
    it("renders hundred, twentyFive, and five links with their titles", () => {
      const { button, model } = refineBtnHarness();

      expect(button.hundred.link.textContent).toBe(model.hundredLink.title);
      expect(button.twentyFive.link.textContent).toBe(
        model.twentyFiveLink.title,
      );
      expect(button.five.link.textContent).toBe(model.fiveLink.title);
      expect(button.buttonContent.contains(button.five.link)).toBe(true);
    });
  });

  describe("update", () => {
    it("hides a link whose model visibility turned off", () => {
      const { button, model } = refineBtnHarness();
      model.fiveLink.visible = false;

      button.update();

      expect(button.five.link.style.display).toBe("none");
      expect(button.twentyFive.link.style.display).toBe("");
    });

    it("shows a link whose model visibility turned on", () => {
      const { button, model } = refineBtnHarness({
        fiveLink: { visible: false },
      });

      button.update();
      expect(button.five.link.style.display).toBe("none");

      model.fiveLink.visible = true;
      button.update();
      expect(button.five.link.style.display).toBe("");
    });
  });
});
