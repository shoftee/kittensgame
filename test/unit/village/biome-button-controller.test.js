// Unit tests for classes.ui.village.BiomeBtnController — the controller
// behind the village map's biome explore buttons.
import { classes, com } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";

function biomeGame() {
  const game = createFakeGame();
  const biomes = [
    {
      name: "plains",
      title: "Plains",
      desc: "A grassy plain.",
      unlocked: true,
    },
    {
      name: "hills",
      title: "Hills",
      desc: "Rolling hills.",
      unlocked: true,
      val: 3,
      on: 2,
      cp: 10,
    },
    {
      name: "forest",
      title: "Forest",
      desc: "A dense forest.",
      unlocked: false,
    },
  ];
  game.village = {
    map: {
      energy: 100,
      squad: { hp: 100 },
      getMaxHP: jest.fn(() => 100),
      toLevel: jest.fn(() => 100),
      updateEffectCached: jest.fn(),
    },
    getBiome: jest.fn((id) => biomes.find((b) => b.name === id)),
  };
  return game;
}

describe("classes.ui.village.BiomeBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = biomeGame();
    controller = new classes.ui.village.BiomeBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.village.BiomeBtnController");
  });

  it("inherits from ButtonController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.ButtonController,
    );
  });

  describe("content", () => {
    it("derives its name and description from its biome", () => {
      const model = controller.fetchModel({ id: "plains" });

      expect(model.name).toBe("Plains");
      expect(model.description).toBe("A grassy plain.");
    });

    it("owns an empty price list", () => {
      const model = controller.fetchModel({ id: "plains" });

      expect(model.prices).toEqual([]);
    });
  });

  describe("fetchModel", () => {
    it("attaches the biome as metadata", () => {
      const model = controller.fetchModel({ id: "plains" });

      expect(model.metadata.name).toBe("plains");
      expect(model.togglable).toBe(true);
    });

    it("resolves the biome from the options id on each fetch", () => {
      const plains = controller.fetchModel({ id: "plains" });
      const hills = controller.fetchModel({ id: "hills" });

      expect(plains.metadata.name).toBe("plains");
      expect(hills.metadata.name).toBe("hills");
      expect(hills.metadata.title).toBe("Hills");
    });

    it("caches the biome lookup by id", () => {
      controller.fetchModel({ id: "plains" });
      controller.fetchModel({ id: "plains" });
      controller.fetchModel({ id: "hills" });

      expect(game.village.getBiome).toHaveBeenCalledTimes(2);
      expect(game.village.getBiome).toHaveBeenNthCalledWith(1, "plains");
      expect(game.village.getBiome).toHaveBeenNthCalledWith(2, "hills");
    });
  });

  describe("getName", () => {
    it("appends the active level once the biome is bought", () => {
      const model = controller.fetchModel({ id: "hills" });

      expect(model.name).toBe("Hills, lv.2 [10.00%]");
    });

    it("marks the current biome with a pointer", () => {
      game.village.map.currentBiome = "hills";

      const model = controller.fetchModel({ id: "hills" });

      expect(model.name).toContain("-> ");
    });
  });

  describe("links", () => {
    it("attaches off and add links with their titles", () => {
      const model = controller.fetchModel({ id: "plains" });

      expect(model.offLinks.map((link) => link.title)).toEqual([
        "-",
        "-$btn.all.minor$",
      ]);
      expect(model.addLinks.map((link) => link.title)).toEqual([
        "+",
        "+$btn.all.minor$",
      ]);
    });

    it("enables the add link while the biome is below its val", () => {
      const model = controller.fetchModel({ id: "hills" });

      expect(model.addLinks[0].cssClass).toBe("enabled");
    });

    it("leaves the add link unhighlighted without a val", () => {
      const model = controller.fetchModel({ id: "plains" });

      expect(model.addLinks[0].cssClass).toBeUndefined();
    });

    it("off/add link handlers mutate the biome's active levels", () => {
      const model = controller.fetchModel({ id: "hills" });

      model.offLinks[0].handler();
      expect(model.metadata.on).toBe(1);

      model.addLinks[0].handler();
      expect(model.metadata.on).toBe(2);
    });

    it("offAll and addAll links set the full active range", () => {
      const model = controller.fetchModel({ id: "hills" });

      model.offLinks[1].handler();
      expect(model.metadata.on).toBe(0);

      model.addLinks[1].handler();
      expect(model.metadata.on).toBe(3);
    });
  });

  describe("getLinks", () => {
    it("returns the off and add dropdown link lists", () => {
      const model = controller.fetchModel({ id: "plains" });

      expect(controller.getLinks(model)).toEqual([
        model.offLinks,
        model.addLinks,
      ]);
    });
  });

  describe("updateVisible", () => {
    it("shows unlocked biomes and hides locked ones", () => {
      const unlocked = { options: { id: "plains" }, visible: false };
      controller.updateVisible(unlocked);
      expect(unlocked.visible).toBe(true);

      const locked = { options: { id: "forest" }, visible: true };
      controller.updateVisible(locked);
      expect(locked.visible).toBe(false);
    });
  });

  describe("updateEnabled", () => {
    const enabledModel = () => ({ options: {}, enabled: true });

    it("disables the button with no energy", () => {
      game.village.map.energy = 0;

      const model = enabledModel();
      controller.updateEnabled(model);

      expect(model.enabled).toBe(false);
    });

    it("disables the button when the squad is nearly dead", () => {
      game.village.map.squad.hp = 10; // below 20% of max HP

      const model = enabledModel();
      controller.updateEnabled(model);

      expect(model.enabled).toBe(false);
    });

    it("keeps the button enabled while the squad can fight", () => {
      const model = enabledModel();
      controller.updateEnabled(model);

      expect(model.enabled).toBe(true);
    });
  });

  describe("on/off/onAll/offAll", () => {
    it("on adds levels up to the biome's val", () => {
      const model = controller.fetchModel({ id: "hills" });

      controller.on(model);

      expect(model.metadata.on).toBe(3);
      expect(model.metadata.cp).toBe(0);
      expect(game.village.map.updateEffectCached).toHaveBeenCalled();
    });

    it("onAll sets the active levels to the biome's val", () => {
      const model = controller.fetchModel({ id: "hills" });

      controller.onAll(model);

      expect(model.metadata.on).toBe(3);
    });

    it("off removes a level and offAll clears all levels", () => {
      const model = controller.fetchModel({ id: "hills" });

      controller.off(model);
      expect(model.metadata.on).toBe(1);

      controller.offAll(model);
      expect(model.metadata.on).toBe(0);
    });
  });
});
