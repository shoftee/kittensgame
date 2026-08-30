// Unit tests for classes.ui.toolbar.ToolbarMOTD.
import { classes } from "../helpers/namespaces";
import {
  expectRegistered,
  stubDojoCreate,
  stubDojoStyle,
  stubDojoClasses,
} from "../helpers/dojo";

describe("classes.ui.toolbar.ToolbarMOTD", () => {
  let restoreDojoCreate;
  let restoreDojoStyle;
  let restoreDojoClasses;
  let game;

  beforeEach(() => {
    restoreDojoCreate = stubDojoCreate();
    restoreDojoStyle = stubDojoStyle();
    restoreDojoClasses = stubDojoClasses();

    game = createFakeGame();
  });

  afterEach(() => {
    restoreDojoCreate();
    restoreDojoStyle();
    restoreDojoClasses();
  });

  test("is registered under its dotted path", () => {
    expectRegistered("classes.ui.toolbar.ToolbarMOTD");
  });

  test("inherits from classes.ui.ToolbarIcon", () => {
    expect(new classes.ui.toolbar.ToolbarMOTD(game)).toBeInstanceOf(
      classes.ui.ToolbarIcon,
    );
  });

  describe("update", () => {
    test("shows motdTitle when server has MOTD", () => {
      game.server.showMotd = true;
      game.server.motdTitle = "Welcome!";
      const icon = new classes.ui.toolbar.ToolbarMOTD(game);
      icon.render(document.createElement("div"));

      icon.update();

      expect(icon.container.innerHTML).toBe("&nbsp;Welcome!&nbsp;");
    });

    test("clears container when no MOTD", () => {
      game.server.showMotd = false;
      const icon = new classes.ui.toolbar.ToolbarMOTD(game);
      icon.render(document.createElement("div"));

      icon.update();

      expect(icon.container.innerHTML).toBe("");
    });

    test("adds freshMessage class when fresh message flag is set", () => {
      game.server.showMotd = true;
      game.server.motdTitle = "Test";
      game.server.motdFreshMessage = true;
      const icon = new classes.ui.toolbar.ToolbarMOTD(game);
      icon.render(document.createElement("div"));

      icon.update();

      expect(icon.container.classList.contains("freshMessage")).toBe(true);
    });

    test("removes freshMessage class when flag is not set", () => {
      game.server.showMotd = true;
      game.server.motdTitle = "Test";
      game.server.motdFreshMessage = false;
      const icon = new classes.ui.toolbar.ToolbarMOTD(game);
      icon.render(document.createElement("div"));

      icon.update();

      expect(icon.container.classList.contains("freshMessage")).toBe(false);
    });
  });

  describe("getTooltip", () => {
    test("returns MOTD content when available", () => {
      game.server.showMotd = true;
      game.server.motdContent = "Hello world";
      const icon = new classes.ui.toolbar.ToolbarMOTD(game);

      const tooltip = icon.getTooltip();

      expect(tooltip).toBe("Message of the day:<br />Hello world");
    });

    test("clears freshMessage flag after showing tooltip", () => {
      game.server.showMotd = true;
      game.server.motdContent = "Hello world";
      game.server.motdFreshMessage = true;
      const icon = new classes.ui.toolbar.ToolbarMOTD(game);

      icon.getTooltip();

      expect(game.server.motdFreshMessage).toBe(false);
    });

    test("returns undefined when no MOTD", () => {
      game.server.showMotd = false;
      const icon = new classes.ui.toolbar.ToolbarMOTD(game);

      const tooltip = icon.getTooltip();

      expect(tooltip).toBeUndefined();
    });
  });
});

function createFakeGame() {
  return {
    server: {
      showMotd: false,
      motdTitle: "",
      motdContent: "",
      motdFreshMessage: false,
    },
  };
}
