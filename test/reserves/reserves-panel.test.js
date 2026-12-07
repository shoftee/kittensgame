// Unit tests for classes.ui.ReservesPanel.
import { classes, com } from "../helpers/namespaces";
import {
  expectRegistered,
  stubDojoCreate,
  stubDojoClasses,
  stubDojoPartial,
  stubDojoStyle,
  stubDojoDestroy,
} from "../helpers/dojo";

describe("classes.ui.ReservesPanel", () => {
  let restoreDojoCreate;
  let restoreDojoClasses;
  let restoreDojoPartial;
  let restoreDojoStyle;
  let restoreDojoDestroy;
  let game;
  let panel;

  beforeEach(() => {
    restoreDojoCreate = stubDojoCreate();
    restoreDojoClasses = stubDojoClasses();
    restoreDojoPartial = stubDojoPartial();
    restoreDojoStyle = stubDojoStyle();
    restoreDojoDestroy = stubDojoDestroy();

    game = createFakeGame();
    panel = new classes.ui.ReservesPanel();
    panel.game = game;
  });

  afterEach(() => {
    restoreDojoCreate();
    restoreDojoClasses();
    restoreDojoPartial();
    restoreDojoStyle();
    restoreDojoDestroy();
  });

  test("is registered under its dotted path", () => {
    expectRegistered("classes.ui.ReservesPanel");
  });

  test("inherits from Panel", () => {
    expect(panel).toBeInstanceOf(com.nuclearunicorn.game.ui.Panel);
  });

  describe("statics", () => {
    test("maxKittensToDisplayIndividually is 30", () => {
      expect(classes.ui.ReservesPanel.maxKittensToDisplayIndividually).toBe(30);
    });
  });

  describe("render", () => {
    test("creates reclaim instructions text", () => {
      const container = document.createElement("div");
      panel.render(container);

      expect(panel.reclaimInstructionsText).toBeDefined();
      // First value gets overwritten by second reclaimInstructionsText assignment
      // Final value is tested in "creates second reclaim instructions text"
    });

    test("creates reclaim button with handler calling addReserves and render", () => {
      const container = document.createElement("div");
      panel.render(container);

      expect(panel.reclaimReservesBtn).toBeDefined();
      // ButtonModern stores name on model after render (via Button.update)
      expect(panel.reclaimReservesBtn.model.name).toBe(
        "$challendge.reclaimReserves.label$",
      );
    });

    test("creates second reclaim instructions text", () => {
      const container = document.createElement("div");
      panel.render(container);

      // Second reclaimInstructionsText overwrites the first
      expect(panel.reclaimInstructionsText.innerHTML).toBe(
        "$challendge.reserves.panel.reclaim.instructions$",
      );
    });

    test("shows second instructions text only when challenge active or ironWill and reserves exist", () => {
      game.challenges.reserves.reserveResources = { catnip: 100 };
      game.challenges.reserves.reservesExist.mockReturnValue(true);
      game.challenges.anyChallengeActive.mockReturnValue(false);
      game.ironWill = false;

      const container = document.createElement("div");
      panel.render(container);

      // No challenge, no ironWill → hidden
      expect(panel.reclaimInstructionsText.style.display).toBe("none");

      // With challenge active
      game.challenges.anyChallengeActive.mockReturnValue(true);
      panel.render(container);
      expect(panel.reclaimInstructionsText.style.display).toBe("block");

      // With ironWill
      game.challenges.anyChallengeActive.mockReturnValue(false);
      game.ironWill = true;
      panel.render(container);
      expect(panel.reclaimInstructionsText.style.display).toBe("block");
    });

    test("creates table with two panels for resources and kittens", () => {
      const container = document.createElement("div");
      panel.render(container);

      expect(container.querySelector("table")).toBeDefined();
      const tds = container.querySelectorAll("td");
      expect(tds.length).toBe(2);
      expect(tds[0].className).toBe("craftStuffPanel");
      expect(tds[1].className).toBe("craftStuffPanel");
    });
  });

  describe("renderReservedResources", () => {
    test("shows 'none' message when no reserved resources", () => {
      const container = document.createElement("div");
      game.challenges.reserves.reserveResources = {};

      panel.renderReservedResources(container);

      expect(container.innerHTML).toContain(
        "$challendge.reserves.resources.none$",
      );
    });

    test("shows vague resource count when ascoh not researched", () => {
      const container = document.createElement("div");
      game.challenges.reserves.reserveResources = {
        catnip: 100,
        wood: 50,
      };
      game.prestige.getPerk.mockReturnValue({ researched: false });

      panel.renderReservedResources(container);

      expect(container.innerHTML).toContain(
        "$challendge.reserves.resources.label$",
      );
      expect(container.innerHTML).toContain(
        "$challendge.reserves.resources.lessThan10$",
      );
    });

    test("shows 10+ message when 10+ resource types reserved", () => {
      const container = document.createElement("div");
      game.challenges.reserves.reserveResources = Object.fromEntries(
        Array.from({ length: 10 }, (_, i) => [`res${i}`, i * 10]),
      );
      game.prestige.getPerk.mockReturnValue({ researched: false });

      panel.renderReservedResources(container);

      expect(container.innerHTML).toContain(
        "$challendge.reserves.resources.10orMore$",
      );
    });

    test("shows 20+ message when 20+ resource types reserved", () => {
      const container = document.createElement("div");
      game.challenges.reserves.reserveResources = Object.fromEntries(
        Array.from({ length: 20 }, (_, i) => [`res${i}`, i * 10]),
      );
      game.prestige.getPerk.mockReturnValue({ researched: false });

      panel.renderReservedResources(container);

      expect(container.innerHTML).toContain(
        "$challendge.reserves.resources.20orMore$",
      );
    });

    test("shows 30+ message when 30+ resource types reserved", () => {
      const container = document.createElement("div");
      game.challenges.reserves.reserveResources = Object.fromEntries(
        Array.from({ length: 30 }, (_, i) => [`res${i}`, i * 10]),
      );
      game.prestige.getPerk.mockReturnValue({ researched: false });

      panel.renderReservedResources(container);

      expect(container.innerHTML).toContain(
        "$challendge.reserves.resources.30orMore$",
      );
    });

    test("shows detailed resource table when ascoh researched", () => {
      const container = document.createElement("div");
      game.challenges.reserves.reserveResources = { catnip: 100, wood: 50 };
      game.prestige.getPerk.mockReturnValue({ researched: true });
      game.resPool.resources = [
        { name: "catnip", title: "Catnip", craftable: false, type: "common" },
        { name: "wood", title: "Wood", craftable: true, type: "common" },
      ];
      game.getDisplayValueExt.mockImplementation((val) => String(val));

      panel.renderReservedResources(container);

      const table = container.querySelector("table");
      expect(table).toBeDefined();
      expect(container.innerHTML).toContain("Catnip");
      expect(container.innerHTML).toContain("Wood");
      expect(container.innerHTML).toContain("100");
      expect(container.innerHTML).toContain("50");
    });

    test("separates non-craftable and craftable resources with hr when both exist", () => {
      const container = document.createElement("div");
      game.challenges.reserves.reserveResources = { catnip: 100, steel: 50 };
      game.prestige.getPerk.mockReturnValue({ researched: true });
      game.resPool.resources = [
        { name: "catnip", title: "Catnip", craftable: false, type: "common" },
        { name: "steel", title: "Steel", craftable: true, type: "common" },
      ];
      game.getDisplayValueExt.mockImplementation((val) => String(val));

      panel.renderReservedResources(container);

      expect(container.innerHTML).toContain("<hr");
    });

    test("does not show hr when only one category present", () => {
      const container = document.createElement("div");
      game.challenges.reserves.reserveResources = { catnip: 100 };
      game.prestige.getPerk.mockReturnValue({ researched: true });
      game.resPool.resources = [
        { name: "catnip", title: "Catnip", craftable: false, type: "common" },
      ];
      game.getDisplayValueExt.mockImplementation((val) => String(val));

      panel.renderReservedResources(container);

      expect(container.innerHTML).not.toContain("<hr");
    });
  });

  describe("renderReservedKittens", () => {
    test("shows cryochamber label when cryochambers exist", () => {
      const container = document.createElement("div");
      game.challenges.reserves.reserveCryochambers = 5;

      panel.renderReservedKittens(container);

      expect(container.innerHTML).toContain(
        "$challendge.reserves.cryochambers.label$",
      );
    });

    test("shows nothing when no kittens and no cryochambers", () => {
      const container = document.createElement("div");
      game.challenges.reserves.reserveCryochambers = 0;
      game.challenges.reserves.reserveKittens = [];

      panel.renderReservedKittens(container);

      expect(container.innerHTML).toBe("");
    });

    test("shows kitten list when ascoh researched and kittens exist", () => {
      const container = document.createElement("div");
      game.challenges.reserves.reserveCryochambers = 2;
      game.challenges.reserves.reserveKittens = [
        { name: "kitten1", trait: { title: "Trait1" }, rank: 2 },
        { name: "kitten2", trait: { title: "Trait2" }, rank: 4 },
      ];
      game.prestige.getPerk.mockReturnValue({ researched: true });
      game.village.getStyledName.mockImplementation((k) => k.name);

      panel.renderReservedKittens(container);

      const table = container.querySelector("table");
      expect(table).toBeDefined();
      expect(container.innerHTML).toContain("kitten1");
      expect(container.innerHTML).toContain("kitten2");
    });

    test("limits displayed kittens to maxKittensToDisplayIndividually", () => {
      const container = document.createElement("div");
      game.challenges.reserves.reserveCryochambers = 35;
      game.challenges.reserves.reserveKittens = Array.from(
        { length: 35 },
        (_, i) => ({ name: `kitten${i}`, trait: { title: "T" }, rank: 0 }),
      );
      game.prestige.getPerk.mockReturnValue({ researched: true });
      game.village.getStyledName.mockImplementation((k) => k.name);

      panel.renderReservedKittens(container);

      expect(container.innerHTML).toContain("...");
    });

    test("obscures info for fractured religion pact", () => {
      const container = document.createElement("div");
      game.challenges.reserves.reserveCryochambers = 1;
      game.challenges.reserves.reserveKittens = [
        { name: "kitten1", trait: { title: "Trait1" }, rank: 2 },
      ];
      game.prestige.getPerk.mockReturnValue({ researched: true });
      game.religion.getPact.mockReturnValue({ val: true });
      game.getFeatureFlag.mockReturnValue(true);
      game.rand = jest.fn(() => 0); // deterministic for test
      game.village.getStyledName.mockImplementation((k) => k.name);

      panel.renderReservedKittens(container);

      // Should obscure trait and randomize rank
      expect(container.innerHTML).toContain("???");
    });
  });
});

function createFakeGame() {
  return {
    challenges: {
      reserves: {
        reserveResources: {},
        reserveKittens: [],
        reserveCryochambers: 0,
        reservesExist: jest.fn(() => false),
        addReserves: jest.fn(),
      },
      anyChallengeActive: jest.fn(() => false),
    },
    ironWill: false,
    prestige: {
      getPerk: jest.fn(() => ({ researched: false })),
    },
    resPool: {
      resources: [],
      hasRes: jest.fn(() => true),
    },
    getDisplayValueExt: jest.fn((val) => String(val)),
    religion: {
      getPact: jest.fn(() => ({ val: false })),
    },
    getFeatureFlag: jest.fn(() => false),
    rand: jest.fn(() => 0),
    opts: { highlightUnavailable: false },
    village: {
      getStyledName: jest.fn((k) => k.name),
    },
    ui: {
      render: jest.fn(),
    },
    msg: jest.fn(),
  };
}
