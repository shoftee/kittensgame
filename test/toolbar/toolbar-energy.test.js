// Unit tests for classes.ui.toolbar.ToolbarEnergy.
import { classes } from "../helpers/namespaces";
import {
  expectRegistered,
  stubDojoCreate,
  stubDojoStyle,
} from "../helpers/dojo";

describe("classes.ui.toolbar.ToolbarEnergy", () => {
  let restoreDojoCreate;
  let restoreDojoStyle;
  let game;

  beforeEach(() => {
    restoreDojoCreate = stubDojoCreate();
    restoreDojoStyle = stubDojoStyle();

    game = createFakeGame();
  });

  afterEach(() => {
    restoreDojoCreate();
    restoreDojoStyle();
  });

  test("is registered under its dotted path", () => {
    expectRegistered("classes.ui.toolbar.ToolbarEnergy");
  });

  test("inherits from classes.ui.ToolbarIcon", () => {
    expect(new classes.ui.toolbar.ToolbarEnergy(game)).toBeInstanceOf(
      classes.ui.ToolbarIcon,
    );
  });

  describe("update", () => {
    test("hides container when electricity not researched", () => {
      game.science.get.mockReturnValue({ researched: false });
      const icon = new classes.ui.toolbar.ToolbarEnergy(game);
      icon.render(document.createElement("div"));

      icon.update();

      expect(icon.container.style.display).toBe("none");
    });

    test("shows container when electricity researched", () => {
      game.science.get.mockReturnValue({ researched: true });
      const icon = new classes.ui.toolbar.ToolbarEnergy(game);
      icon.render(document.createElement("div"));

      icon.update();

      expect(icon.container.style.display).toBe("");
    });

    test("shows net energy with lightning bolt icon", () => {
      game.science.get.mockReturnValue({ researched: true });
      game.resPool.energyProd = 150;
      game.resPool.energyCons = 90;
      const icon = new classes.ui.toolbar.ToolbarEnergy(game);
      icon.render(document.createElement("div"));

      icon.update();

      expect(icon.container.innerHTML).toContain("⚡&nbsp;60");
      expect(icon.container.innerHTML).toContain("$unit.watt$");
    });

    test("adds warning class when production < consumption", () => {
      game.science.get.mockReturnValue({ researched: true });
      game.resPool.energyProd = 50;
      game.resPool.energyCons = 100;
      const icon = new classes.ui.toolbar.ToolbarEnergy(game);
      icon.render(document.createElement("div"));

      icon.update();

      expect(icon.container.classList.contains("warning")).toBe(true);
      expect(icon.container.classList.contains("warningWinter")).toBe(false);
    });

    test("adds warningWinter class when winter production < consumption but normal >= consumption", () => {
      game.science.get.mockReturnValue({ researched: true });
      game.resPool.energyProd = 100;
      game.resPool.energyCons = 80;
      game.resPool.energyWinterProd = 60;
      const icon = new classes.ui.toolbar.ToolbarEnergy(game);
      icon.render(document.createElement("div"));

      icon.update();

      expect(icon.container.classList.contains("warning")).toBe(false);
      expect(icon.container.classList.contains("warningWinter")).toBe(true);
    });

    test("removes warning classes when production >= consumption in both cases", () => {
      game.science.get.mockReturnValue({ researched: true });
      game.resPool.energyProd = 100;
      game.resPool.energyCons = 80;
      game.resPool.energyWinterProd = 90;
      const icon = new classes.ui.toolbar.ToolbarEnergy(game);
      icon.render(document.createElement("div"));

      icon.update();

      expect(icon.container.classList.contains("warning")).toBe(false);
      expect(icon.container.classList.contains("warningWinter")).toBe(false);
    });
  });

  describe("getTooltip", () => {
    test("shows production, consumption, and no penalty when net >= 0", () => {
      game.resPool.energyProd = 120;
      game.resPool.energyCons = 80;
      game.getDisplayValueExt.mockImplementation((val) => String(val));
      game.resPool.getEnergyDelta.mockReturnValue(1);
      const icon = new classes.ui.toolbar.ToolbarEnergy(game);

      const tooltip = icon.getTooltip();

      expect(tooltip).toContain("$navbar.energy.prod$");
      expect(tooltip).toContain("120");
      expect(tooltip).toContain("$navbar.energy.cons$");
      expect(tooltip).toContain("80");
      expect(tooltip).not.toContain("$navbar.energy.penalty$");
    });

    test("includes penalty when net < 0", () => {
      game.resPool.energyProd = 50;
      game.resPool.energyCons = 100;
      game.getDisplayValueExt.mockImplementation((val) => String(val));
      game.resPool.getEnergyDelta.mockReturnValue(0.5);
      const icon = new classes.ui.toolbar.ToolbarEnergy(game);

      const tooltip = icon.getTooltip();

      expect(tooltip).toContain("$navbar.energy.penalty$");
      expect(tooltip).toContain("-50%");
    });
  });
});

function createFakeGame() {
  return {
    science: {
      get: jest.fn(() => ({ researched: true })),
    },
    resPool: {
      energyProd: 100,
      energyCons: 50,
      energyWinterProd: 80,
      getEnergyDelta: jest.fn(() => 1),
      get: jest.fn(() => ({ value: 0 })),
    },
    getDisplayValueExt: jest.fn((val) => String(val)),
  };
}
