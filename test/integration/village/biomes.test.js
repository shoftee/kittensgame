const sim = require("@/test/helpers/sim");

describe("biomes", () => {
  test("biome descriptions are keyed as desc", () => {
    const game = sim.makeGame();

    expect(game.village.getBiome("mountain").desc).toBe(
      "Improves mineral generation by 1% per level",
    );
  });
});
