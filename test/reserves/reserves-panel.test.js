// Unit tests for classes.ui.ReservesPanel.
import { classes, com } from "../helpers/namespaces";
import { createFakeGame } from "../helpers/fake-game";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";

describe("classes.ui.ReservesPanel", () => {
  let restoreDojo;
  let game;
  let panel;

  beforeEach(() => {
    restoreDojo = installDojoStubs(
      "create",
      "classes",
      "partial",
      "style",
      "destroy",
    );

    game = createFakeGame({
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
    });
    panel = new classes.ui.ReservesPanel();
    panel.game = game;
  });

  afterEach(() => {
    restoreDojo();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.ReservesPanel");
  });

  it("inherits from Panel", () => {
    expect(panel).toBeInstanceOf(com.nuclearunicorn.game.ui.Panel);
  });

  describe("statics", () => {
    it("maxKittensToDisplayIndividually is 30", () => {
      expect(classes.ui.ReservesPanel.maxKittensToDisplayIndividually).toBe(30);
    });
  });

  describe("render", () => {
    it("creates reclaim instructions text", () => {
      const container = document.createElement("div");
      panel.render(container);

      expect(panel.reclaimInstructionsText).toBeDefined();
      // First value gets overwritten by second reclaimInstructionsText assignment
      // Final value is tested in "creates second reclaim instructions text"
    });

    it("creates reclaim button with handler calling addReserves and render", () => {
      const container = document.createElement("div");
      panel.render(container);

      expect(panel.reclaimReservesBtn).toBeDefined();
      // ButtonModern stores name on model after render (via Button.update)
      expect(panel.reclaimReservesBtn.model.name).toBe(
        "$challendge.reclaimReserves.label$",
      );
    });

    it("creates second reclaim instructions text", () => {
      const container = document.createElement("div");
      panel.render(container);

      // Second reclaimInstructionsText overwrites the first
      expect(panel.reclaimInstructionsText.innerHTML).toBe(
        "$challendge.reserves.panel.reclaim.instructions$",
      );
    });

    it("shows second instructions text only when challenge active or ironWill and reserves exist", () => {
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

    it("creates table with two panels for resources and kittens", () => {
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
    it("shows 'none' message when no reserved resources", () => {
      const container = document.createElement("div");
      game.challenges.reserves.reserveResources = {};

      panel.renderReservedResources(container);

      expect(container.innerHTML).toContain(
        "$challendge.reserves.resources.none$",
      );
    });

    it("shows vague resource count when ascoh not researched", () => {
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

    it("shows 10+ message when 10+ resource types reserved", () => {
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

    it("shows 20+ message when 20+ resource types reserved", () => {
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

    it("shows 30+ message when 30+ resource types reserved", () => {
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

    it("shows detailed resource table when ascoh researched", () => {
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

    it("separates non-craftable and craftable resources with hr when both exist", () => {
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

    it("does not show hr when only one category present", () => {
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
    it("shows cryochamber label when cryochambers exist", () => {
      const container = document.createElement("div");
      game.challenges.reserves.reserveCryochambers = 5;

      panel.renderReservedKittens(container);

      expect(container.innerHTML).toContain(
        "$challendge.reserves.cryochambers.label$",
      );
    });

    it("shows nothing when no kittens and no cryochambers", () => {
      const container = document.createElement("div");
      game.challenges.reserves.reserveCryochambers = 0;
      game.challenges.reserves.reserveKittens = [];

      panel.renderReservedKittens(container);

      expect(container.innerHTML).toBe("");
    });

    it("shows kitten list when ascoh researched and kittens exist", () => {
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

    it("limits displayed kittens to maxKittensToDisplayIndividually", () => {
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

    it("obscures info for fractured religion pact", () => {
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

  describe("reclaim button handler", () => {
    it("reclaims reserves and rerenders the ui when clicked", () => {
      panel.render(document.createElement("div"));

      panel.reclaimReservesBtn.onClick({});

      expect(game.challenges.reserves.addReserves).toHaveBeenCalledTimes(1);
      expect(game.ui.render).toHaveBeenCalledTimes(1);
    });

    it("the reclaim button is only visible with no active challenge and reserves present", () => {
      panel.render(document.createElement("div"));

      game.challenges.reserves.reservesExist.mockReturnValue(true);
      game.challenges.anyChallengeActive.mockReturnValue(false);
      game.ironWill = false;
      panel.reclaimReservesBtn.update();
      expect(panel.reclaimReservesBtn.model.visible).toBe(true);

      game.challenges.anyChallengeActive.mockReturnValue(true);
      panel.reclaimReservesBtn.update();
      expect(panel.reclaimReservesBtn.model.visible).toBe(false);

      game.challenges.anyChallengeActive.mockReturnValue(false);
      game.ironWill = true;
      panel.reclaimReservesBtn.update();
      expect(panel.reclaimReservesBtn.model.visible).toBe(false);
    });
  });

  describe("resource row styling", () => {
    function rowSetup(resource) {
      const container = document.createElement("div");
      game.challenges.reserves.reserveResources = { [resource.name]: 5 };
      game.prestige.getPerk.mockReturnValue({ researched: true });
      game.resPool.resources = [resource];
      game.getDisplayValueExt.mockImplementation((val) => String(val));
      panel.renderReservedResources(container);
      return container;
    }

    it("colors uncommon resources coral", () => {
      const container = rowSetup({
        name: "elderBox",
        title: "Elder Box",
        craftable: false,
        type: "uncommon",
      });

      const td = container.querySelectorAll("td")[0];
      expect(td.style.color).toBe("Coral");
    });

    it("colors rare resources orange with a coral glow", () => {
      const container = rowSetup({
        name: "relic",
        title: "Relic",
        craftable: false,
        type: "rare",
      });

      const td = container.querySelectorAll("td")[0];
      expect(td.style.color).toBe("orange");
      expect(td.style.textShadow).toContain("Coral");
    });

    it("uses the resource's own color when it has one", () => {
      const container = rowSetup({
        name: "unicorns",
        title: "Unicorns",
        craftable: false,
        type: "common",
        color: "teal",
      });

      const td = container.querySelectorAll("td")[0];
      expect(td.style.color).toBe("teal");
    });

    it("applies custom style objects onto the name cell", () => {
      const container = rowSetup({
        name: "spice",
        title: "Spice",
        craftable: false,
        type: "common",
        style: { fontWeight: "bold" },
      });

      const td = container.querySelectorAll("td")[0];
      expect(td.style.fontWeight).toBe("bold");
    });

    it("skips reserved entries the resource pool does not know", () => {
      const container = document.createElement("div");
      game.challenges.reserves.reserveResources = { ghostRes: 5 };
      game.prestige.getPerk.mockReturnValue({ researched: true });
      game.resPool.resources = [];
      panel.renderReservedResources(container);

      // no rows rendered, no crash
      expect(container.querySelectorAll("tr").length).toBe(0);
    });

    it("skips reserved resources whose amount is zero", () => {
      const container = document.createElement("div");
      game.challenges.reserves.reserveResources = { catnip: 0, wood: 5 };
      game.prestige.getPerk.mockReturnValue({ researched: true });
      game.resPool.resources = [
        { name: "catnip", title: "Catnip", craftable: false, type: "common" },
        { name: "wood", title: "Wood", craftable: true, type: "common" },
      ];
      panel.renderReservedResources(container);

      expect(container.innerHTML).toContain("Wood");
      expect(container.innerHTML).not.toContain("Catnip");
    });

    it("reports a non-number resource amount on the console", () => {
      const container = document.createElement("div");
      game.challenges.reserves.reserveResources = { catnip: 100 };
      game.prestige.getPerk.mockReturnValue({ researched: true });
      game.resPool.resources = [
        { name: "catnip", title: "Catnip", craftable: false, type: "common" },
      ];
      const errorSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      // reserved map mutated to hold a non-number
      panel.createSingleResourceRow(
        { name: "catnip", title: "Catnip", craftable: false },
        undefined,
        game.challenges.reserves.reserveResources,
        container,
      );

      expect(errorSpy).toHaveBeenCalledWith(
        "Invalid resourceAmount passed to createSingleResourceRow!",
      );
      errorSpy.mockRestore();
    });
  });

  describe("update", () => {
    it("keeps the panel visible with chronophysics even without reserves", () => {
      panel.render(document.createElement("div"));
      game.challenges.reserves.reservesExist.mockReturnValue(false);
      game.science.get.mockImplementation((id) => ({
        researched: id === "chronophysics",
      }));

      panel.update();

      expect(panel.visible).toBe(true);
    });

    it("hides the panel without reserves and without chronophysics", () => {
      panel.render(document.createElement("div"));
      game.challenges.reserves.reservesExist.mockReturnValue(false);
      game.science.get.mockImplementation(() => ({ researched: false }));

      panel.update();

      expect(panel.visible).toBe(false);
    });

    it("shows the panel when reserves exist", () => {
      panel.render(document.createElement("div"));
      game.challenges.reserves.reservesExist.mockReturnValue(true);
      game.science.get.mockImplementation(() => ({ researched: false }));

      panel.update();

      expect(panel.visible).toBe(true);
    });

    it("refreshes the reclaim button on update", () => {
      panel.render(document.createElement("div"));
      const updateSpy = jest.spyOn(panel.reclaimReservesBtn, "update");

      panel.update();

      expect(updateSpy).toHaveBeenCalled();
    });

    it("hides the instructions when reserves exist but no challenge is running", () => {
      panel.render(document.createElement("div"));
      game.challenges.reserves.reservesExist.mockReturnValue(true);
      game.challenges.anyChallengeActive.mockReturnValue(false);
      game.ironWill = false;

      panel.update();

      expect(panel.reclaimInstructionsText.style.display).toBe("none");
    });
  });
});
