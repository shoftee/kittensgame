const sim = require("@/test/helpers/sim");

test("unlockAll unlocks every chronoforge upgrade", () => {
  const game = sim.makeGame();

  game.time.unlockAll();

  expect(game.time.chronoforgeUpgrades.every((cfu) => cfu.unlocked)).toBe(true);
});

test("undoing a cryochamber fix refunds its price", () => {
  const game = sim.makeGame();
  game.time.getVSU("cryochambers").val = 1;
  game.time.getVSU("cryochambers").on = 1;

  game.time.undo({ action: "fixCryochamber", val: 1 });

  expect(game.time.getVSU("usedCryochambers").val).toBe(1);
  expect(game.resPool.get("timeCrystal").value).toBe(100);
});
