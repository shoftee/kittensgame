// Unit tests for classes.village.ui.HuntBtn — the view behind the hunt button,
// which renders and keeps the fifth/half/all squad links in sync with the model.
import { classes } from "../helpers/namespaces";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";
import { createFakeGame } from "../helpers/fake-game";

// Builds a real rendered HuntBtn against a jsdom container, with a model
// shaped like the one HuntButtonController.fetchModel produces.
function renderedHuntBtn(linkOverrides = {}) {
  const game = createFakeGame();
  const controller = new classes.village.ui.HuntButtonController(game);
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
  for (const [key, value] of Object.entries(linkOverrides)) {
    Object.assign(model[key], value);
  }

  const button = new classes.village.ui.HuntBtn(
    {
      name: "hunt",
      description: "hunt description",
      prices: [],
      controller,
    },
    game,
  );
  const container = document.createElement("div");
  button.render(container);
  button.renderLinks();
  return { game, button, model, container };
}

describe("classes.village.ui.HuntBtn", () => {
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
    expectRegistered("classes.village.ui.HuntBtn");
  });

  it("inherits from ButtonModern", () => {
    const { button } = renderedHuntBtn();
    expect(button).toBeInstanceOf(com.nuclearunicorn.game.ui.ButtonModern);
  });

  describe("renderLinks", () => {
    it("renders all three hunt links into the button content", () => {
      const { button } = renderedHuntBtn();

      expect(button.huntFifthHref.link.textContent).toBe(
        button.model.fifthLink.title,
      );
      expect(button.huntHalfHref.link.textContent).toBe(
        button.model.halfLink.title,
      );
      expect(button.huntAllHref.link.textContent).toBe(
        button.model.allLink.title,
      );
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
