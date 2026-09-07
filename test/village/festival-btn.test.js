// Unit tests for classes.village.ui.FestivalButton — the view behind the
// hold-festival button, which renders and keeps the x10/x100 links in sync
// with the model, including the "rightestLink" highlighting.
import { classes } from "../helpers/namespaces";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";
import { createFakeGame } from "../helpers/fake-game";

function renderedFestivalButton(linkOverrides = {}) {
  const game = createFakeGame();
  game.prestige.getPerk = jest.fn(() => ({ researched: true }));
  // Afford many festivals by default so both links are visible:
  game.resPool.get = jest.fn((name) => ({
    name,
    value: { manpower: 150000, culture: 500000, parchment: 250000 }[name] ?? 0,
  }));
  const controller = new classes.village.ui.FestivalButtonController(game);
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

  const button = new classes.village.ui.FestivalButton(
    {
      name: "festival",
      description: "festival description",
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

describe("classes.village.ui.FestivalButton", () => {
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
    expectRegistered("classes.village.ui.FestivalButton");
  });

  it("inherits from ButtonModern", () => {
    const { button } = renderedFestivalButton();
    expect(button).toBeInstanceOf(com.nuclearunicorn.game.ui.ButtonModern);
  });

  describe("renderLinks", () => {
    it("renders both festival links with their titles", () => {
      const { button } = renderedFestivalButton();

      expect(button.x100.link.textContent).toBe("x100");
      expect(button.x10.link.textContent).toBe("x10");
      expect(button.buttonContent.contains(button.x10.link)).toBe(true);
    });
  });

  describe("update", () => {
    it("shows both links when the model marks them visible", () => {
      const { button } = renderedFestivalButton();

      button.update();

      expect(button.x10.link.style.display).toBe("");
      expect(button.x100.link.style.display).toBe("");
    });

    it("hides both links when the model marks them invisible", () => {
      const { button } = renderedFestivalButton({
        x10Link: { visible: false },
        x100Link: { visible: false },
      });

      button.update();

      expect(button.x10.link.style.display).toBe("none");
      expect(button.x100.link.style.display).toBe("none");
    });

    it("marks the x100 link as the rightmost when it is visible", () => {
      const { button } = renderedFestivalButton();

      button.update();

      expect(button.x100.link.classList.contains("rightestLink")).toBe(true);
      expect(button.x10.link.classList.contains("rightestLink")).toBe(false);
    });

    it("moves the rightmost marking to the x10 link when x100 is hidden", () => {
      const { button } = renderedFestivalButton({
        x100Link: { visible: false },
      });

      button.update();

      expect(button.x100.link.classList.contains("rightestLink")).toBe(false);
      expect(button.x10.link.classList.contains("rightestLink")).toBe(true);
    });

    it("marks neither link as rightmost when both are hidden", () => {
      const { button } = renderedFestivalButton({
        x10Link: { visible: false },
        x100Link: { visible: false },
      });

      button.update();

      expect(button.x100.link.classList.contains("rightestLink")).toBe(false);
      expect(button.x10.link.classList.contains("rightestLink")).toBe(false);
    });
  });
});
