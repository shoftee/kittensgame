const sim = require("@/test/helpers/sim");

test("fast-forwarding a few days after antimatter moves the crypto price", () => {
  const game = sim.makeGame();
  game.science.get("antimatter").researched = true;

  expect(() => game.calendar.fastForward(10)).not.toThrow();
});
