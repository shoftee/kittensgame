const sim = require("@/test/helpers/sim");

describe("workshop craft affordability", () => {
  let game;

  beforeEach(() => {
    game = sim.makeGame();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  function beamWood() {
    return game.workshop
      .getCraftPrice(game.workshop.getCraft("beam"))
      .find((price) => price.name == "wood").val;
  }

  describe("craft", () => {
    it("refuses and charges nothing when the stock falls short", () => {
      game.resPool.get("wood").maxValue = 1e6;
      game.resPool.get("wood").value = beamWood() - 1;

      expect(game.workshop.craft("beam", 1)).toBe(false);
      expect(game.resPool.get("wood").value).toBe(beamWood() - 1);
      expect(game.resPool.get("beam").value).toBe(0);
    });

    it("crafts and charges the price when the stock covers it", () => {
      game.resPool.get("wood").maxValue = 1e6;
      game.resPool.get("wood").value = beamWood();

      expect(game.workshop.craft("beam", 1)).toBe(true);
      expect(game.resPool.get("wood").value).toBe(0);
      expect(game.resPool.get("beam").value).toBeGreaterThan(0);
    });
  });

  describe("craftByEngineers", () => {
    function assignEngineer() {
      const beam = game.workshop.getCraft("beam");
      beam.value = 1;
      beam.progress = 0;
      jest
        .spyOn(game.workshop, "getEffectEngineer")
        .mockImplementation((name, afterCraft) => (afterCraft ? 0 : 0.25));
      return beam;
    }

    it("marks the craft limited when the stock can't cover its progress", () => {
      const beam = assignEngineer();
      game.resPool.get("wood").value = 0;

      game.workshop.craftByEngineers(1);

      expect(beam.isLimitedAmt).toBe(true);
      expect(beam.progress).toBe(0);
    });

    it("advances progress when the stock covers its share of the price", () => {
      const beam = assignEngineer();
      game.resPool.get("wood").maxValue = 1e6;
      game.resPool.get("wood").value = beamWood() * 0.25;

      game.workshop.craftByEngineers(1);

      expect(beam.isLimitedAmt).toBe(false);
      expect(beam.progress).toBe(0.25);
    });
  });
});
