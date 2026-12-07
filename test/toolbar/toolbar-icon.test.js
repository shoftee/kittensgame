// Unit tests for classes.ui.ToolbarIcon.
import { classes } from "../helpers/namespaces";
import { expectRegistered, stubDojoCreate } from "../helpers/dojo";

describe("classes.ui.ToolbarIcon", () => {
  let restoreDojoCreate;

  beforeEach(() => {
    restoreDojoCreate = stubDojoCreate();
  });

  afterEach(() => {
    restoreDojoCreate();
  });

  const newGame = () => ({ id: "fake-game" });

  test("is registered under its dotted path", () => {
    expectRegistered("classes.ui.ToolbarIcon");
  });

  test("constructor stores the game reference", () => {
    const game = newGame();

    expect(new classes.ui.ToolbarIcon(game).game).toBe(game);
  });

  test("getOpts defaults to updating with a tooltip", () => {
    const icon = new classes.ui.ToolbarIcon(newGame());

    expect(icon.getOpts()).toEqual({ needUpdate: true, hasTooltip: true });
  });

  test("getTooltip is unimplemented by default", () => {
    const icon = new classes.ui.ToolbarIcon(newGame());

    expect(icon.getTooltip()).toBe("Unimplemented");
  });

  test("update and onClick are safe no-ops", () => {
    const icon = new classes.ui.ToolbarIcon(newGame());

    expect(() => icon.update()).not.toThrow();
    expect(() => icon.onClick()).not.toThrow();
  });

  describe("render", () => {
    test("appends a toolbarIcon span to the container and stores it", () => {
      const icon = new classes.ui.ToolbarIcon(newGame());
      const container = document.createElement("div");

      const result = icon.render(container);

      expect(result).toBe(icon.container);
      expect(container.children.length).toBe(1);
      expect(result.tagName).toBe("SPAN");
      expect(result.className).toBe("toolbarIcon");
    });
  });
});
