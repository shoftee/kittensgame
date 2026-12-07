const sim = require("@/test/helpers/sim");

test("recalculating 1000Years refreshes the temporal press", () => {
  const game = sim.makeGame();
  const years = game.challenges.getChallenge("1000Years");
  const press = game.time.getCFU("temporalPress");
  expect(press.isAutomationEnabled).toBeNull();

  years.on = 2;
  years.calculateEffects(years, game);

  expect(press.isAutomationEnabled).toBe(false);
});

test("recalculating black sky moves the marker corruption ratio", () => {
  const game = sim.makeGame();
  const blackSky = game.challenges.getChallenge("blackSky");
  const marker = game.religion.getZU("marker");
  blackSky.on = 1;

  blackSky.calculateEffects(blackSky, game);

  expect(marker.effects.corruptionRatio).toBeCloseTo(0.0000011, 12);

  blackSky.active = true;
  blackSky.calculateEffects(blackSky, game);

  expect(marker.effects.corruptionRatio).toBeCloseTo(0.000001, 12);
});

test("recalculating pacifism weakens the weapon upgrades", () => {
  const game = sim.makeGame();
  const pacifism = game.challenges.getChallenge("pacifism");
  const bow = game.workshop.get("compositeBow");
  expect(bow.effects.manpowerJobRatio).toBeCloseTo(0.5, 10);

  pacifism.on = 1;
  pacifism.active = true;
  pacifism.calculateEffects(pacifism, game);

  expect(bow.effects.manpowerJobRatio).toBeCloseTo(0.45, 10);
});
