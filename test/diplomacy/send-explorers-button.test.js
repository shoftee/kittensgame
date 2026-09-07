// Unit tests for classes.trade.ui.SendExplorersButton — the view behind the
// send-explorers button, which tags its DOM node with the "explore" class.
import { classes } from "../helpers/namespaces";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";
import { createFakeGame } from "../helpers/fake-game";

function buttonHarness() {
  const game = createFakeGame();
  const button = new classes.trade.ui.SendExplorersButton(
    {
      name: "send explorers",
      description: "explorers description",
      prices: [],
      controller: new classes.trade.ui.SendExplorersButtonController(game),
    },
    game,
  );
  return { game, button };
}

describe("classes.trade.ui.SendExplorersButton", () => {
  let restoreDojo;
  let button;

  beforeEach(() => {
    restoreDojo = installDojoStubs(
      "create",
      "classes",
      "style",
      "connect",
      "partial",
    );

    ({ button } = buttonHarness());
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.trade.ui.SendExplorersButton");
  });

  it("inherits from ButtonModern", () => {
    expect(button).toBeInstanceOf(com.nuclearunicorn.game.ui.ButtonModern);
  });

  describe("afterRender", () => {
    it("renders into a container and tags the node with the explore class", () => {
      const container = document.createElement("div");

      button.render(container);
      button.afterRender();

      expect(container.contains(button.domNode)).toBe(true);
      expect(button.domNode.classList.contains("explore")).toBe(true);
    });

    it("keeps the base class list when tagging (btn nosel stay intact)", () => {
      button.render(document.createElement("div"));
      button.afterRender();

      expect(button.domNode.classList.contains("btn")).toBe(true);
      expect(button.domNode.classList.contains("nosel")).toBe(true);
      expect(button.domNode.classList.contains("disabled")).toBe(false);
    });

    it("does not duplicate the explore class on a second call", () => {
      button.render(document.createElement("div"));
      button.afterRender();
      button.afterRender();

      expect(
        [...button.domNode.classList].filter((c) => c === "explore"),
      ).toHaveLength(1);
    });
  });

  describe("render smoke", () => {
    it("renders the controller's model into the container", () => {
      const container = document.createElement("div");

      button.render(container);

      expect(button.model).toBeDefined();
      const label =
        '<div class="label"><span class="label-content">send explorers</span></div>';
      expect(button.model.name).toBe(label);
      expect(button.buttonTitle.innerHTML).toBe(label);

      expect(container.contains(button.domNode)).toBe(true);
    });
  });
});
