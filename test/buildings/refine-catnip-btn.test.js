// Unit tests for classes.game.ui.RefineCatnipButton — the view behind the
// refine-catnip button, which renders and keeps the x100 link in sync with
// the model.
import { classes } from "../helpers/namespaces";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";
import { createFakeGame } from "../helpers/fake-game";

function renderedRefineCatnipButton(x100Visible = true) {
  const game = createFakeGame();
  const controller = new classes.game.ui.RefineCatnipButtonController(game);
  // Button.update() re-fetches the model through the controller on every call.
  // Memoize fetchModel so the model object (and any test mutations of it)
  // survives update():
  let memoized;
  const realFetchModel = controller.fetchModel.bind(controller);
  controller.fetchModel = (opts) => {
    if (!memoized) {
      memoized = realFetchModel(opts);
    }
    return memoized;
  };
  const model = controller.fetchModel({
    prices: [{ name: "catnip", val: 100 }],
  });
  // fetchModel builds the x100 link after the controller reads the resources;
  // patch its visibility to whatever the test needs:
  model.x100Link.visible = x100Visible;

  const button = new classes.game.ui.RefineCatnipButton(
    {
      name: "refine",
      description: "refine description",
      prices: [{ name: "catnip", val: 100 }],
      controller,
    },
    game,
  );
  const container = document.createElement("div");
  button.render(container);
  button.renderLinks();
  // The first update only creates the x100 link; the second one applies its
  // visibility style:
  button.update();
  button.update();
  return { game, button, model, container };
}

describe("classes.game.ui.RefineCatnipButton", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installDojoStubs(
      "create",
      "classes",
      "style",
      "connect",
      "partial",
      "destroy",
      "place",
    );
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
