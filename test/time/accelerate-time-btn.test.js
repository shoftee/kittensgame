// Unit tests for classes.ui.time.AccelerateTimeBtn — the view behind the
// temporal-flux acceleration button, which renders and keeps the on/off
// toggle link in sync with the model.
import { classes, com } from "../helpers/namespaces";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";
import { createFakeGame } from "../helpers/fake-game";

function accelerateButtonHarness({ isAccelerated = false } = {}) {
  const game = createFakeGame();
  game.time = { isAccelerated };
  const controller = new classes.ui.time.AccelerateTimeBtnController(game);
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
  const model = controller.fetchModel({ prices: [] });

  const button = new classes.ui.time.AccelerateTimeBtn(
    {
      name: "accelerate",
      description: "accelerate description",
      prices: [],
      controller,
    },
    game,
  );
  const container = document.createElement("div");
  button.render(container);
  button.renderLinks();
  button.update();
  return { game, button, model, container };
}

describe("classes.ui.time.AccelerateTimeBtn", () => {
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
    expectRegistered("classes.ui.time.AccelerateTimeBtn");
  });

  it("inherits from ButtonModern", () => {
    const { button } = accelerateButtonHarness();
    expect(button).toBeInstanceOf(com.nuclearunicorn.game.ui.ButtonModern);
  });

  describe("renderLinks", () => {
    it("renders the toggle link", () => {
      const { button } = accelerateButtonHarness();

      expect(button.toggle).toBeDefined();
      expect(button.buttonContent.contains(button.toggle.link)).toBe(true);
    });

    it("shows the off-state title when time is not accelerated", () => {
      const { button, model } = accelerateButtonHarness({
        isAccelerated: false,
      });

      expect(button.toggle.link.textContent).toBe(model.toggle.title);
      expect(model.toggle.cssClass).toBe("fugit-off");
    });

    it("shows the on-state title when time is accelerated", () => {
      const { button, model } = accelerateButtonHarness({
        isAccelerated: true,
      });

      expect(button.toggle.link.textContent).toBe(model.toggle.title);
      expect(model.toggle.cssClass).toBe("fugit-on");
    });
  });

  describe("update", () => {
    it("syncs the toggle link title with the model", () => {
      const { button, model } = accelerateButtonHarness();
      model.toggle.title = "$btn.on.minor$";

      button.update();

      expect(button.toggle.link.textContent).toBe("$btn.on.minor$");
    });

    it("applies the model's cssClass to the link", () => {
      const { button, model } = accelerateButtonHarness();
      model.toggle.cssClass = "fugit-on";

      button.update();

      expect(button.toggle.link.className).toBe("fugit-on");
    });
  });
});
