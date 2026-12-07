const sim = require("@/test/helpers/sim");
const {
  PolicyBtnController,
} = require("@/src/components/science/PolicyBtnController");

test("researching fullIndustrialization refreshes the factory craft bonus", () => {
  const game = sim.makeGame();
  game.resPool.get("titanium").value = 10000;
  game.resPool.get("plate").value = 10000;
  game.resPool.get("concrate").value = 1000;
  sim.buy(game, "factory");
  expect(game.bld.get("factory").effects.craftRatio).toBeCloseTo(0.05);

  game.resPool.get("culture").value = 10000;
  game.opts.noConfirm = true;
  game.science.getPolicy("fullIndustrialization").unlocked = true;
  const controller = new PolicyBtnController(game);
  const model = controller.fetchModel({ id: "fullIndustrialization" });

  expect(controller.buyItem(model, {})).toEqual({
    itemBought: true,
    reason: "paid-for",
  });

  expect(game.bld.get("factory").effects.craftRatio).toBeCloseTo(0.05 * 1.05);
});

test("researching cryochamberExtraction consumes a cryochamber", () => {
  const game = sim.makeGame();
  game.resPool.get("manpower").value = 10000;
  game.opts.noConfirm = true;
  game.science.getPolicy("cryochamberExtraction").unlocked = true;
  const controller = new PolicyBtnController(game);
  const model = controller.fetchModel({ id: "cryochamberExtraction" });

  expect(controller.buyItem(model, {})).toEqual({
    itemBought: true,
    reason: "paid-for",
  });

  const used = game.time.getVSU("usedCryochambers");
  expect(used.val).toBe(1);
  expect(used.on).toBe(1);
});

test("researching upfrontPayment charges the upfront cost for active pacts", () => {
  const game = sim.makeGame();
  game.religion.getPact("pactOfCleansing").on = 1;
  game.religion.getPact("pactOfDestruction").on = 1;
  game.resPool.get("necrocorn").value = 100;
  game.opts.noConfirm = true;
  game.science.getPolicy("upfrontPayment").unlocked = true;
  const controller = new PolicyBtnController(game);
  const model = controller.fetchModel({ id: "upfrontPayment" });

  expect(controller.buyItem(model, {})).toEqual({
    itemBought: true,
    reason: "paid-for",
  });

  // 100 - 1 policy price - 2 per active pact * 2 active pacts
  expect(game.resPool.get("necrocorn").value).toBe(95);
});
