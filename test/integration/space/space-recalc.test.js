const sim = require("@/test/helpers/sim");
const {
  PlanetBuildingBtnController,
} = require("@/src/components/space/PlanetBuildingBtnController");

function grant(game, names) {
  for (const name of names) {
    game.resPool.get(name).value = 1e9;
  }
}

function buy(controller, meta) {
  const model = { options: { id: meta.name }, metadata: meta, enabled: true };
  model.prices = controller.getPrices(model);
  controller.build(model, 1);
}

test("buying a satellite boosts the observatory science ratio", () => {
  const game = sim.makeGame();
  grant(game, ["titanium", "oil", "science", "starchart"]);
  const sattelite = game.space.getBuilding("sattelite");
  const observatory = game.bld.get("observatory");
  expect(observatory.effects.scienceRatio).toBeCloseTo(0.25, 10);

  buy(new PlanetBuildingBtnController(game), sattelite);

  expect(sattelite.on).toBe(1);
  expect(observatory.effects.scienceRatio).toBeCloseTo(0.2625, 10);
});

test("buying a satellite recomputes the black sky satellite penalty", () => {
  const game = sim.makeGame();
  grant(game, ["titanium", "oil", "science", "starchart"]);
  game.ironWill = false;
  const blackSky = game.challenges.getChallenge("blackSky");
  blackSky.on = 1;
  blackSky.active = true;
  blackSky.effects.bskSattelitePenalty = 0;
  const sattelite = game.space.getBuilding("sattelite");

  buy(new PlanetBuildingBtnController(game), sattelite);

  expect(blackSky.effects.bskSattelitePenalty).toBeCloseTo(0.1, 10);
});

test("buying a heatsink raises the containment chamber antimatter cap", () => {
  const game = sim.makeGame();
  grant(game, ["science", "relic", "kerosene", "thorium"]);
  const heatsink = game.space.getBuilding("heatsink");
  const chamber = game.space.getBuilding("containmentChamber");
  expect(chamber.effects.antimatterMax).toBe(100);

  buy(new PlanetBuildingBtnController(game), heatsink);

  expect(heatsink.on).toBe(1);
  expect(chamber.effects.antimatterMax).toBeCloseTo(102, 10);
});

test("buying hydroponics raises the terraforming station kitten cap", () => {
  const game = sim.makeGame();
  grant(game, ["unobtainium", "kerosene"]);
  const hydroponics = game.space.getBuilding("hydroponics");
  const station = game.space.getBuilding("terraformingStation");
  expect(station.effects.maxKittens).toBe(1);

  buy(new PlanetBuildingBtnController(game), hydroponics);

  expect(hydroponics.on).toBe(1);
  expect(station.effects.maxKittens).toBeCloseTo(
    1 + game.getUnlimitedDR(1, 100),
    10,
  );
});

test("buying a molten core raises the tectonic energy output", () => {
  const game = sim.makeGame();
  grant(game, ["uranium", "science"]);
  const core = game.space.getBuilding("moltenCore");
  const tectonic = game.space.getBuilding("tectonic");
  expect(tectonic.effects.energyProduction).toBe(25);

  buy(new PlanetBuildingBtnController(game), core);

  expect(core.on).toBe(1);
  expect(tectonic.effects.energyProduction).toBeCloseTo(26.25, 10);
});
