// Unit tests for classes.game.ui.RefineCatnipButton — the view behind the
// refine-catnip button, which renders and keeps the x100 link in sync with
// the model.
import { classes, com } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";
import {
  installButtonViewStubs,
  renderButtonView,
} from "../helpers/button-view";

function renderedRefineCatnipButton(x100Visible = true) {
  return renderButtonView(
    classes.game.ui.RefineCatnipButton,
    classes.game.ui.RefineCatnipButtonController,
    { prices: [{ name: "catnip", val: 100 }] },
    {
      // The first update only creates the x100 link; the second one applies
      // its visibility style:
      updates: 2,
      afterFetch: (model) => {
        // fetchModel builds the x100 link after the controller reads the
        // resources; patch its visibility to whatever the test needs:
        model.x100Link.visible = x100Visible;
      },
    },
  );
}

describe("classes.game.ui.RefineCatnipButton", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installButtonViewStubs();
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.game.ui.RefineCatnipButton");
  });

  it("inherits from ButtonModern", () => {
    const { button } = renderedRefineCatnipButton();
    expect(button).toBeInstanceOf(com.nuclearunicorn.game.ui.ButtonModern);
  });

  describe("update", () => {
    it("renders the x100 link on the first update", () => {
      const { button } = renderedRefineCatnipButton(true);

      expect(button.x100Href).toBeDefined();
      expect(button.x100Href.link.textContent).toBe("x100");
      expect(button.buttonContent.contains(button.x100Href.link)).toBe(true);
    });

    it("hides the x100 link when the model marks it invisible", () => {
      const { button } = renderedRefineCatnipButton(false);

      expect(button.x100Href.link.style.display).toBe("none");
    });

    it("shows the x100 link when the model marks it visible", () => {
      const { button, model } = renderedRefineCatnipButton(false);

      expect(button.x100Href.link.style.display).toBe("none");

      model.x100Link.visible = true;
      button.update();
      expect(button.x100Href.link.style.display).toBe("");
    });

    it("keeps the existing link on later updates instead of re-adding", () => {
      const { button, model } = renderedRefineCatnipButton(true);
      const originalLink = button.x100Href.link;

      model.x100Link.visible = false;
      button.update();

      expect(button.x100Href.link).toBe(originalLink);
      expect(button.x100Href.link.style.display).toBe("none");
    });
  });
});
