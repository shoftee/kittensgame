const sim = require("@/test/helpers/sim");
const {
  BuildingBtnModernController,
} = require("@/src/components/buildings/BuildingBtnModernController");

function limitedDR(effect, limit) {
  const maxUndiminished = 0.75 * limit;
  if (effect <= maxUndiminished) {
    return effect;
  }
  const diminishedPortion = effect - maxUndiminished;
  const delta = 0.25 * limit;
  return maxUndiminished + (1 - delta / (diminishedPortion + delta)) * delta;
}

function grant(game, names) {
  for (const name of names) {
    game.resPool.get(name).value = 1000000;
  }
}

function buy(game, name) {
  grant(game, [
    "scaffold",
    "iron",
    "titanium",
    "plate",
    "concrate",
    "blueprint",
    "science",
    "unobtainium",
    "timeCrystal",
    "microchip",
  ]);
  const bld = game.bld.get(name);
  bld.unlocked = true;
  bld.unlockable = true;
  sim.buy(game, name);
  return bld;
}

test("building a reactor refreshes the harbor storage caps", () => {
  const game = sim.makeGame();
  game.workshop.get("cargoShips").researched = true;
  game.workshop.get("reactorVessel").researched = true;
  game.resPool.get("ship").value = 1000;

  const harbor = buy(game, "harbor");
  game.upgrade({ buildings: ["harbor"] });
  expect(harbor.effects.catnipMax).toBeCloseTo(
    2500 * (1 + limitedDR(10, 2.25)),
    1,
  );

  const reactor = buy(game, "reactor");
  expect(reactor.on).toBe(1);
  expect(harbor.effects.catnipMax).toBeCloseTo(
    2500 * (1 + limitedDR(10, 2.25 + 0.05)),
    1,
  );
});

test("toggling a chronosphere adjusts the cryochamber support", () => {
  const game = sim.makeGame();
  const chronosphere = buy(game, "chronosphere");
  expect(chronosphere.on).toBe(1);
  const cryochambers = game.time.getVSU("cryochambers");
  expect(cryochambers.limitBuild).toBe(1);

  const controller = new BuildingBtnModernController(game);
  const model = {
    options: { building: "chronosphere" },
    metaAccessor: game.bld.getBuildingExt("chronosphere"),
    metadata: chronosphere,
    enabled: true,
  };
  controller.off(model, 1);

  expect(chronosphere.on).toBe(0);
  expect(cryochambers.limitBuild).toBe(0);
});
