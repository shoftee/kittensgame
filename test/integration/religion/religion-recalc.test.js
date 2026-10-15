const sim = require("@/test/helpers/sim");
const {
  ReligionBtnController,
} = require("@/src/components/religion/ReligionBtnController");
const {
  TranscendenceBtnController,
} = require("@/src/components/religion/TranscendenceBtnController");

function toggleOn(controller, meta) {
  controller.on({ metadata: meta, enabled: true });
}

test("turning on scholasticism refreshes the temple science cap", () => {
  const game = sim.makeGame();
  const temple = game.bld.get("temple");
  const scholasticism = game.religion.getRU("scholasticism");
  scholasticism.val = 1;
  expect(temple.effects.scienceMax).toBe(0);

  toggleOn(new ReligionBtnController(game), scholasticism);

  expect(scholasticism.on).toBe(1);
  expect(temple.effects.scienceMax).toBe(500);
});

test("turning on transcendence makes the worship upgrades repeatable", () => {
  const game = sim.makeGame();
  const transcendence = game.religion.getRU("transcendence");
  const solarchant = game.religion.getRU("solarchant");
  transcendence.val = 1;
  expect(solarchant.noStackable).toBe(true);

  toggleOn(new ReligionBtnController(game), transcendence);

  expect(transcendence.on).toBe(1);
  expect(solarchant.noStackable).toBe(false);
});

test("turning on blazar raises the temporal impedance", () => {
  const game = sim.makeGame();
  const blazar = game.religion.getTU("blazar");
  blazar.val = 1;
  const impedance = game.time.getCFU("temporalImpedance");
  expect(impedance.effects.timeImpedance).toBe(1000);

  toggleOn(new TranscendenceBtnController(game), blazar);

  expect(blazar.on).toBe(1);
  expect(impedance.effects.timeImpedance).toBe(1100);
});
