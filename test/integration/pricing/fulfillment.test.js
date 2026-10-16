// Integration tests for the FulfillmentManager tick wiring.
const sim = require("@/test/helpers/sim");

describe("FulfillmentManager", () => {
  it("has no fulfillment state before the first tick", () => {
    const game = sim.makeGame();

    expect(game.fulfillment.get("bld:mine")).toBeUndefined();
  });

  it("computes fulfillment for the real recipe tables on each tick", () => {
    const game = sim.makeGame();

    sim.runTicks(game, 1);

    const mine = game.fulfillment.get("bld:mine");
    expect(mine).toBeDefined();
    expect(mine.lines[0]).toMatchObject({ name: "wood", val: 100 });
    expect(mine.affordable).toBe(false);

    expect(game.fulfillment.get("tech:archery")).toBeDefined();
    expect(game.fulfillment.get("craft:wood")).toBeDefined();
    expect(game.fulfillment.get("embassy:sharks")).toBeDefined();
  });

  it("stores craft and synthetic action recipes", () => {
    const game = sim.makeGame();

    sim.runTicks(game, 1);

    expect(game.fulfillment.get("craft:wood")).toBeDefined();
    expect(game.fulfillment.get("action:upgradeHQ").lines[0]).toMatchObject({
      name: "manpower",
      val: 250,
    });
  });

  it("refreshes state as resources change", () => {
    const game = sim.makeGame();

    sim.runTicks(game, 1);
    expect(game.fulfillment.get("tech:archery").affordable).toBe(false);

    game.resPool.get("science").value = 100000;
    sim.runTicks(game, 1);

    expect(game.fulfillment.get("tech:archery").affordable).toBe(true);
  });
});
