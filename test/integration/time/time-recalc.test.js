const sim = require("@/test/helpers/sim");
const {
  ChronoforgeBtnController,
} = require("@/src/components/time/ChronoforgeBtnController");
const {
  VoidSpaceBtnController,
} = require("@/src/components/time/VoidSpaceBtnController");

function buy(controller, meta) {
  const model = { options: { id: meta.name }, metadata: meta, enabled: true };
  model.prices = controller.getPrices(model);
  controller.build(model, 1);
}

test("buying a time boiler raises the blast furnace heat cap", () => {
  const game = sim.makeGame();
  game.workshop.get("chronoforge").researched = true;
  game.resPool.get("timeCrystal").value = 1e6;
  const boiler = game.time.getCFU("timeBoiler");
  const furnace = game.time.getCFU("blastFurnace");
  expect(furnace.effects.heatMax).toBe(100);

  buy(new ChronoforgeBtnController(game), boiler);

  expect(boiler.on).toBe(1);
  expect(furnace.effects.heatMax).toBe(110);
});

test("buying a temporal accelerator raises the temporal impedance", () => {
  const game = sim.makeGame();
  game.workshop.get("chronoforge").researched = true;
  game.resPool.get("timeCrystal").value = 1e6;
  game.resPool.get("relic").value = 1e6;
  const accelerator = game.time.getCFU("temporalAccelerator");
  const impedance = game.time.getCFU("temporalImpedance");
  expect(impedance.effects.timeImpedance).toBe(1000);

  buy(new ChronoforgeBtnController(game), accelerator);

  expect(accelerator.on).toBe(1);
  expect(impedance.effects.timeImpedance).toBe(1050);
});

test("buying a void rift boosts the harvester energy output", () => {
  const game = sim.makeGame();
  game.resPool.get("void").value = 1e6;
  const rift = game.time.getVSU("voidRift");
  const harvester = game.space.getBuilding("hrHarvester");
  expect(harvester.effects.energyProduction).toBe(1);

  buy(new VoidSpaceBtnController(game), rift);

  expect(rift.on).toBe(1);
  expect(harvester.effects.energyProduction).toBeCloseTo(1.1);
});
