// Unit tests for classes.ui.toolbar.ToolbarHappiness.
import { classes } from "../helpers/namespaces";
import { createFakeGame } from "../helpers/fake-game";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";

describe("classes.ui.toolbar.ToolbarHappiness", () => {
  let restoreDojo;
  let game;

  beforeEach(() => {
    restoreDojo = installDojoStubs("create", "style");

    game = createFakeGame({
      resPool: {
        resources: [
          { type: "common", name: "catnip", value: 100 },
          { type: "luxury", name: "ivory", value: 10 },
        ],
        get: jest.fn((name) => {
          if (name === "karma") {
            return { value: 0 };
          }
          if (name === "wrappingPaper") {
            return { value: 0 };
          }
          return { value: 0 };
        }),
      },
      village: {
        getKittens: jest.fn(() => 10),
        happiness: 0.5,
        getUnhappiness: jest.fn(() => 0),
        maxKittens: 25,
        getEnvironmentEffect: jest.fn(() => 0),
      },
      calendar: { festivalDays: 0, season: 0 },
    });
  });

  afterEach(() => {
    restoreDojo();
  });

  test("is registered under its dotted path", () => {
    expectRegistered("classes.ui.toolbar.ToolbarHappiness");
  });

  test("inherits from classes.ui.ToolbarIcon", () => {
    expect(new classes.ui.toolbar.ToolbarHappiness(game)).toBeInstanceOf(
      classes.ui.ToolbarIcon,
    );
  });

  describe("update", () => {
    test("hides the container when kittens <= 5", () => {
      game.village.getKittens.mockReturnValue(5);
      const icon = new classes.ui.toolbar.ToolbarHappiness(game);
      icon.render(document.createElement("div"));

      icon.update();

      expect(icon.container.style.display).toBe("none");
    });

    test("shows the container when kittens > 5", () => {
      game.village.getKittens.mockReturnValue(6);
      const icon = new classes.ui.toolbar.ToolbarHappiness(game);
      icon.render(document.createElement("div"));

      icon.update();

      expect(icon.container.style.display).toBe("");
    });

    test("renders happiness percentage in the container", () => {
      game.village.getKittens.mockReturnValue(10);
      game.village.happiness = 0.87;
      const icon = new classes.ui.toolbar.ToolbarHappiness(game);
      icon.render(document.createElement("div"));

      icon.update();

      expect(icon.container.innerHTML).toBe("(:3)&nbsp;87%");
    });
  });

  describe("getTooltip", () => {
    test("builds a tooltip string with base, buildings, and rare resources", () => {
      const icon = new classes.ui.toolbar.ToolbarHappiness(game);
      const tooltip = icon.getTooltip();

      expect(tooltip).toContain("$village.happiness.base$: 100%");
      expect(tooltip).toContain("$village.happiness.buildings$");
      expect(tooltip).toContain("$village.happiness.rare.resources$");
    });

    test("does not stack elderBox happiness with wrapping paper", () => {
      // elderBox adds luxury happiness, but only when wrappingPaper is 0;
      // Present Boxes and Wrapping Paper do not stack.
      game.resPool.resources.push({
        type: "rare",
        name: "elderBox",
        value: 1,
      });
      game.resPool.get.mockImplementation((name) => {
        if (name === "wrappingPaper") {
          return { value: 1 };
        }
        return { value: 0 };
      });
      const icon = new classes.ui.toolbar.ToolbarHappiness(game);

      const tooltip = icon.getTooltip();

      // One luxury's worth of happiness total: elderBox's contribution is
      // cancelled out, leaving only ivory's.
      expect(tooltip).toContain("$village.happiness.rare.resources$: +10%");
    });

    test("includes karma happiness when karma > 0", () => {
      game.resPool.get.mockImplementation((name) => {
        if (name === "karma") {
          return { value: 50 };
        }
        return { value: 0 };
      });
      const icon = new classes.ui.toolbar.ToolbarHappiness(game);
      const tooltip = icon.getTooltip();

      expect(tooltip).toContain("$village.happiness.karma$");
    });

    test("includes festival happiness when festivalDays > 0", () => {
      game.calendar.festivalDays = 3;
      game.getEffect.mockImplementation((name) =>
        name === "festivalRatio" ? 0.5 : 0,
      );
      const icon = new classes.ui.toolbar.ToolbarHappiness(game);
      const tooltip = icon.getTooltip();

      expect(tooltip).toContain("$village.happiness.festival$");
    });

    test("includes unhappiness penalty breakdown", () => {
      game.village.getUnhappiness.mockReturnValue(20);
      game.getEffect.mockImplementation((name) =>
        name === "unhappinessRatio" ? 0.25 : 0,
      );
      const icon = new classes.ui.toolbar.ToolbarHappiness(game);
      const tooltip = icon.getTooltip();

      expect(tooltip).toContain("$village.happiness.penalty$");
      expect(tooltip).toContain("$village.happiness.penalty.base$");
      expect(tooltip).toContain("$village.happiness.penalty.mitigated$");
    });

    test("includes environment effect", () => {
      game.village.getEnvironmentEffect.mockReturnValue(15);
      const icon = new classes.ui.toolbar.ToolbarHappiness(game);
      const tooltip = icon.getTooltip();

      expect(tooltip).toContain("$village.happiness.environment$");
    });

    test("includes challenge happiness when present", () => {
      game.getEffect.mockImplementation((name) =>
        name === "challengeHappiness" ? 10 : 0,
      );
      const icon = new classes.ui.toolbar.ToolbarHappiness(game);
      const tooltip = icon.getTooltip();

      expect(tooltip).toContain("$village.happiness.challenges$");
    });

    test("includes overpopulation penalty when over max kittens", () => {
      game.village.getKittens.mockReturnValue(30);
      game.village.maxKittens = 25;
      const icon = new classes.ui.toolbar.ToolbarHappiness(game);
      const tooltip = icon.getTooltip();

      expect(tooltip).toContain("$village.happiness.overpopulation$");
      expect(tooltip).toContain("-10%");
    });
  });
});
