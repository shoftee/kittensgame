const sim = require("@/test/helpers/sim");

test("unlockAll unlocks every chronoforge upgrade", () => {
  const game = sim.makeGame();

  game.time.unlockAll();

  expect(game.time.chronoforgeUpgrades.every((cfu) => cfu.unlocked)).toBe(true);
});
