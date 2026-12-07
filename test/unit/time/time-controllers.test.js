// Unit tests for the time-tab button controllers: AccelerateTime,
// UseHeat, VoidSpace, and FixCryochamber.
import { classes } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";
import { captureUndoEvents } from "@/test/helpers/undo";
import { renderLabel } from "@/test/helpers/render-label";
import { AccelerateTimeBtnController } from "@/src/components/time/AccelerateTimeBtnController";
import { FixCryochamberBtnController } from "@/src/components/time/FixCryochamberBtnController";
import { ShatterTCBtnController } from "@/src/components/time/ShatterTCBtnController";
import { UseHeatBtnController } from "@/src/components/time/UseHeatBtnController";
import { VoidSpaceBtnController } from "@/src/components/time/VoidSpaceBtnController";

describe("AccelerateTimeBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame({
      time: { id: 4, isAccelerated: false },
      resPool: {
        get: jest.fn((name) => ({
          name,
          title: name,
          value: 0,
          maxValue: 3000,
          unlocked: true,
        })),
        hasRes: jest.fn(() => true),
        isStorageLimited: jest.fn(() => false),
        addResEvent: jest.fn(),
        payPrices: jest.fn(),
        resources: [],
      },
    });
    controller = new AccelerateTimeBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("owns its name and description", () => {
    const model = controller.fetchModel({});

    expect(model.name).toBe("$time.AccelerateTimeBtn.label$");
    expect(model.description).toBe("$time.AccelerateTimeBtn.desc$");
  });

  it("builds the on/off toggle from the acceleration state", () => {
    game.time.isAccelerated = false;
    const off = controller.fetchModel({});
    expect(off.toggle.title).toBe("$btn.off.minor$");
    expect(off.toggle.tooltip).toBe("$time.AccelerateTimeBtn.tooltip.normal$");
    expect(off.toggle.cssClass).toBe("fugit-off");

    game.time.isAccelerated = true;
    const on = controller.fetchModel({});
    expect(on.toggle.title).toBe("$btn.on.minor$");
    expect(on.toggle.tooltip).toBe(
      "$time.AccelerateTimeBtn.tooltip.accelerated$",
    );
    expect(on.toggle.cssClass).toBe("fugit-on");
  });

  it("turns acceleration off and zeroes flux when the player has no flux", () => {
    game.time.isAccelerated = true;
    const flux = { value: 0, maxValue: 3000 };
    game.resPool.get.mockImplementation((name) =>
      name === "temporalFlux" ? flux : { name, value: 0 },
    );

    const result = controller.buyItem(null, null);

    expect(game.time.isAccelerated).toBe(false);
    expect(flux.value).toBe(0);
    expect(result).toEqual({ itemBought: true, reason: "item-is-free" });
  });

  it("toggles acceleration when the player has flux", () => {
    const flux = { value: 10, maxValue: 3000 };
    game.resPool.get.mockImplementation((name) =>
      name === "temporalFlux" ? flux : { name, value: 0 },
    );

    const first = controller.buyItem(null, null);
    expect(game.time.isAccelerated).toBe(true);

    const second = controller.buyItem(null, null);
    expect(game.time.isAccelerated).toBe(false);
    expect(first.itemBought).toBe(true);
    expect(second.itemBought).toBe(true);
  });

  it("returns the toggle link", () => {
    const model = controller.fetchModel({});

    expect(controller.getLinks(model)).toEqual([model.toggle]);
  });
});

describe("UseHeatBtnController", () => {
  let game;
  let controller;
  let furnace;

  function timeStub(heat) {
    furnace = { heat };
    return {
      id: 4,
      testShatter: 0,
      getCFU: jest.fn((id) => (id === "blastFurnace" ? furnace : { heat: 0 })),
      shatter: jest.fn(),
      shatterInGroupCycles: jest.fn(),
    };
  }

  beforeEach(() => {
    game = createFakeGame({ time: timeStub(250) });
    game.workshop.get.mockImplementation((name) => ({
      name,
      researched: true,
    }));
    controller = new UseHeatBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("owns its name and description", () => {
    const model = controller.fetchModel({});

    expect(model.name).toBe("$time.use.heat$");
    expect(model.description).toBe("$time.use.heat.desc$");
  });

  it("prices one shatter at 100 heat per unit", () => {
    expect(controller.getPricesMultiple(null, 3)).toEqual({ heat: 300 });
  });

  it("accepts the purchase when the furnace holds enough heat", () => {
    const model = { enabled: true };
    expect(controller.hasResources(model)).toBe(true);
  });

  it("checks the furnace heat price through fulfillment", () => {
    const isAffordable = jest.spyOn(game.fulfillment, "isAffordable");

    controller.hasResources({ enabled: true });

    expect(isAffordable).toHaveBeenCalledWith([
      { name: "furnaceHeat", val: 100 },
    ]);
  });

  it("rejects the purchase when the furnace heat is below the price", () => {
    game.time = timeStub(50);
    const model = { enabled: true };
    expect(controller.hasResources(model)).toBe(false);
  });

  it("buys one shatter by paying heat from the furnace", () => {
    const model = { enabled: true };
    const result = controller.buyItem(model, null);

    expect(furnace.heat).toBe(150);
    expect(game.time.shatter).toHaveBeenCalledWith(1);
    expect(result).toEqual({ itemBought: true, reason: "paid-for" });
  });

  it("refuses to buy when the furnace heat is insufficient", () => {
    game.time = timeStub(50);
    const model = { enabled: true };
    const result = controller.buyItem(model, null);

    expect(game.time.shatter).not.toHaveBeenCalled();
    expect(result).toEqual({ itemBought: false, reason: "cannot-afford" });
  });

  it("refuses to buy a disabled button", () => {
    const model = { enabled: false };
    const result = controller.buyItem(model, null);

    expect(furnace.heat).toBe(250);
    expect(result).toEqual({ itemBought: false, reason: "not-enabled" });
  });

  it("shatters an explicit amount, paying the heat for it", () => {
    const model = { enabled: true };
    controller.doShatterAmt(model, 2);
    expect(furnace.heat).toBe(50);
    expect(game.time.shatter).toHaveBeenCalledWith(2);
  });

  it("keeps the heat when the amount outruns the furnace", () => {
    game.time = timeStub(150);
    controller.doShatterAmt({ enabled: true }, 2);
    expect(furnace.heat).toBe(150);
    expect(game.time.shatter).not.toHaveBeenCalled();
  });

  it("shatters nothing when a disabled button shatters an amount", () => {
    controller.doShatterAmt({ enabled: false }, 2);
    expect(furnace.heat).toBe(250);
    expect(game.time.shatter).not.toHaveBeenCalled();
  });

  it("routes through shatterInGroupCycles when the test flag is set", () => {
    game.time = timeStub(250);
    game.time.testShatter = 1;
    controller.doShatter({ enabled: true }, 2);
    expect(game.time.shatterInGroupCycles).toHaveBeenCalledWith(2);
    expect(game.time.shatter).not.toHaveBeenCalled();
  });

  it("is visible only once tachyon moderator is researched", () => {
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(true);

    game.workshop.get.mockImplementation((name) => ({
      name,
      researched: false,
    }));
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });

  it("returns the use-all link, plus the custom link when present", () => {
    const model = controller.fetchModel({});
    expect(controller.getLinks(model)).toEqual([model.useAllLink]);

    game.getEffect = jest.fn(() => 25);
    const boosted = controller.fetchModel({});
    expect(controller.getLinks(boosted)).toEqual([
      boosted.useAllLink,
      boosted.customLink,
    ]);
  });

  it("offers as many shatters as the furnace heat affords, at least 2", () => {
    const model = controller.fetchModel({});

    expect(model.useAllLink.title).toBe("x2");
    expect(model.useAllLink.visible).toBe(true);

    game.time = timeStub(1000);
    const rich = controller.fetchModel({});
    expect(rich.useAllLink.title).toBe("x10");
    expect(rich.useAllLink.visible).toBe(true);
  });

  it("hides the use-all link the furnace cannot afford", () => {
    game.time = timeStub(150);

    const model = controller.fetchModel({});

    expect(model.useAllLink.visible).toBe(false);
  });

  it("keeps an unaffordable use-all link visible when non-applicable buttons show", () => {
    game.time = timeStub(150);

    expect(controller.fetchModel({}).useAllLink.visible).toBe(false);

    game.opts.showNonApplicableButtons = true;

    expect(controller.fetchModel({}).useAllLink.visible).toBe(true);
  });

  it("shatters the affordable amount when the use-all link is clicked", () => {
    const model = controller.fetchModel({});

    model.useAllLink.handler();

    expect(furnace.heat).toBe(50);
    expect(game.time.shatter).toHaveBeenCalledWith(2);
  });
});

describe("ShatterTCBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame({
      time: { heat: 0 },
      calendar: {
        yearsPerCycle: 5,
        cyclesPerEra: 5,
        darkFutureYears: jest.fn(() => 0),
        cycleEffectsBasics: jest.fn(),
        festivalDays: 0,
        season: 0,
      },
      challenges: {
        isActive: jest.fn(() => false),
        getChallenge: jest.fn(() => ({ researched: false })),
      },
    });
    game.getEffect.mockImplementation((name) => (name === "heatMax" ? 100 : 0));
    controller = new ShatterTCBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("owns its name and description", () => {
    const model = controller.fetchModel({});

    expect(model.name).toBe("$time.shatter.tc$");
    expect(model.description).toBe("$time.shatter.tc.desc$");
  });

  it("appends the overheat warning to its name", () => {
    game.time.heat = 150;
    const model = controller.fetchModel({});

    const name = renderLabel(model.name);
    expect(name).toContain("$time.shatter.tc$");
    expect(name).toContain('class="genericWarning"');
    expect(name).toContain("(!)");
  });

  it("owns the base one-time-crystal shatter price", () => {
    const model = controller.fetchModel({});

    expect(model.prices).toEqual([{ name: "timeCrystal", val: 1 }]);
    expect(controller.getPricesMultiple(model, 1)).toEqual({
      void: 0,
      timeCrystal: 1,
    });
  });

  it("adds a void surcharge when the shatterVoidCost effect applies", () => {
    game.getEffect.mockImplementation((name) =>
      name === "shatterVoidCost" ? 3 : name === "heatMax" ? 100 : 0,
    );
    const model = controller.fetchModel({});

    expect(controller.getPricesMultiple(model, 1)).toEqual({
      void: 3,
      timeCrystal: 1,
    });
  });

  it("returns the cycle links, plus the custom link when present", () => {
    const model = controller.fetchModel({});
    expect(controller.getLinks(model)).toEqual([
      model.tenErasLink,
      model.previousCycleLink,
      model.nextCycleLink,
    ]);

    game.getEffect.mockImplementation((name) =>
      name === "shatterYearBoost" ? 25 : name === "heatMax" ? 100 : 0,
    );
    const boosted = controller.fetchModel({});
    expect(controller.getLinks(boosted)).toEqual([
      boosted.tenErasLink,
      boosted.previousCycleLink,
      boosted.nextCycleLink,
      boosted.customLink,
    ]);
  });

  it("disables the button when the crystals don't cover one shatter", () => {
    game.resPool.get = jest.fn((name) => ({ name, value: 0, unlocked: true }));

    const model = controller.fetchModel({});

    expect(model.enabled).toBe(false);
  });

  it("enables the button when the crystals cover one shatter", () => {
    game.resPool.get = jest.fn((name) => ({ name, value: 1, unlocked: true }));

    const model = controller.fetchModel({});

    expect(model.enabled).toBe(true);
  });

  it("hides a cycle link the player cannot afford", () => {
    game.opts.showNonApplicableButtons = false;
    game.resPool.get = jest.fn((name) => ({ name, value: 1, unlocked: true }));

    const model = controller.fetchModel({});

    expect(model.nextCycleLink.visible).toBe(false);
  });

  it("shows every cycle link once showNonApplicableButtons is on", () => {
    game.opts.showNonApplicableButtons = true;
    game.resPool.get = jest.fn((name) => ({ name, value: 0, unlocked: true }));

    const model = controller.fetchModel({});

    expect(model.nextCycleLink.visible).toBe(true);
    expect(model.previousCycleLink.visible).toBe(true);
    expect(model.tenErasLink.visible).toBe(true);
  });

  it("stays hidden until a time crystal has been seen", () => {
    game.resPool.get = jest.fn((name) => ({ name, unlocked: false }));
    const model = controller.fetchModel({});

    controller.updateVisible(model);
    expect(model.visible).toBe(false);

    game.resPool.get = jest.fn((name) => ({ name, unlocked: true }));
    const seen = controller.fetchModel({});
    controller.updateVisible(seen);
    expect(seen.visible).toBe(true);
  });
});

describe("VoidSpaceBtnController", () => {
  let game;
  let controller;

  function vsu(name, extra = {}) {
    return { name, label: name, val: 0, on: 0, ...extra };
  }

  beforeEach(() => {
    game = createFakeGame({
      time: {
        id: 4,
        getVSU: jest.fn((id) => vsu(id)),
      },
      prestige: {
        getPerk: jest.fn(() => ({ researched: false })),
        getBurnedParagonRatio: jest.fn(() => 0),
      },
    });
    game.workshop.get.mockImplementation((name) => ({
      name,
      researched: true,
    }));
    controller = new VoidSpaceBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.time.VoidSpaceBtnController");
  });

  it("registers the same class the classic tree constructs", () => {
    expect(classes.ui.time.VoidSpaceBtnController).toBe(VoidSpaceBtnController);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.time.VoidSpaceBtnController");
  });

  it("reports its type as voidSpace", () => {
    expect(controller.getType()).toBe("voidSpace");
  });

  it("looks the void-space upgrade up by id", () => {
    const meta = vsu("cryochambers");
    game.time.getVSU.mockReturnValue(meta);
    const model = { options: { id: "cryochambers" } };

    expect(controller.getMetadata(model)).toBe(meta);
    expect(game.time.getVSU).toHaveBeenCalledWith("cryochambers");
  });

  it("shows the built/running split for partially-on cryochambers", () => {
    const model = {
      options: { id: "cryochambers" },
      metadata: vsu("cryochambers", { label: "Cryochambers", val: 5, on: 3 }),
    };
    expect(renderLabel(controller.getName(model))).toBe("Cryochambers (3/5)");
  });

  it("falls back to the inherited name when cryochambers are fully on", () => {
    const model = {
      options: { id: "cryochambers" },
      metadata: vsu("cryochambers", { label: "Cryochambers", val: 5, on: 5 }),
    };
    const name = renderLabel(controller.getName(model));
    expect(name).toContain("Cryochambers");
    expect(name).not.toContain("(5/5)");
  });

  it("discounts karma prices by the burned paragon ratio", () => {
    game.prestige.getBurnedParagonRatio.mockReturnValue(0.5);
    game.getLimitedDR.mockImplementation((effect, cap) =>
      Math.min(effect, cap),
    );
    const model = {
      options: { id: "cryochambers" },
      metadata: vsu("cryochambers", {
        prices: [
          { name: "karma", val: 1000 },
          { name: "timeCrystal", val: 10 },
        ],
      }),
    };

    const prices = controller.getPrices(model);

    // 1000 * (1 - min(0.01*0.5, 1)) = 995
    expect(prices[0].val).toBeCloseTo(995);
    expect(prices[1].val).toBe(10);
  });

  it("registers an undo event when a void-space upgrade is built", () => {
    const undoEvents = captureUndoEvents(game);
    game.hasResources = true;
    const meta = vsu("cryochambers", { priceRatio: 1, prices: [] });
    game.time.getVSU.mockReturnValue(meta);

    const model = {
      options: { id: "cryochambers" },
      metadata: meta,
      enabled: true,
    };
    jest.spyOn(controller, "hasResources").mockReturnValue(true);
    controller.build(model, 1);

    const buildEvents = undoEvents.filter(
      ([, data]) => data.action === "buildVSU",
    );
    expect(buildEvents.length).toBe(1);
    expect(buildEvents[0][1]).toMatchObject({
      action: "buildVSU",
      metaId: "cryochambers",
      val: 1,
    });
  });

  it("skips undo registration when nothing was built", () => {
    const undoEvents = captureUndoEvents(game);
    const meta = vsu("cryochambers", { priceRatio: 1, prices: [] });
    game.time.getVSU.mockReturnValue(meta);

    const model = {
      options: { id: "cryochambers" },
      metadata: meta,
      enabled: false,
    };
    controller.build(model, 1);

    expect(undoEvents.length).toBe(0);
  });
});

describe("FixCryochamberBtnController", () => {
  let game;
  let controller;
  let cry;
  let usedCry;

  beforeEach(() => {
    cry = {
      name: "cryochambers",
      label: "Cryochambers",
      val: 0,
      on: 0,
      calculateEffects: jest.fn(),
    };
    usedCry = {
      name: "usedCryochambers",
      label: "Used Cryochambers",
      val: 3,
      on: 3,
      unlocked: true,
      fixPrices: [{ name: "temporalFlux", val: 1 }],
    };
    game = createFakeGame({
      time: {
        id: 4,
        getVSU: jest.fn((id) => (id === "cryochambers" ? cry : usedCry)),
      },
    });
    game.workshop.get.mockImplementation((name) => ({
      name,
      researched: true,
    }));
    controller = new FixCryochamberBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.time.FixCryochamberBtnController");
  });

  it("registers the same class the classic tree constructs", () => {
    expect(classes.ui.time.FixCryochamberBtnController).toBe(
      FixCryochamberBtnController,
    );
  });

  it("owns its name and description", () => {
    const model = controller.fetchModel({});

    expect(model.name).toBe("$time.fixCryochambers.label$");
    expect(model.description).toBe("$time.fixCryochambers.desc$");
  });

  it("reports nothing to fix when no used cryochambers exist", () => {
    usedCry.val = 0;
    const result = controller.buyItem({ visible: true }, null);
    expect(result).toEqual({ itemBought: false, reason: "already-bought" });
  });

  it("refuses to fix an invisible button", () => {
    const result = controller.buyItem({ visible: false }, null);
    expect(result).toEqual({ itemBought: false, reason: "not-unlocked" });
  });

  it("refuses to fix when the player cannot pay the fix price", () => {
    game.resPool.hasRes.mockReturnValue(false);
    const result = controller.buyItem(
      { visible: true, prices: usedCry.fixPrices },
      null,
    );
    expect(result).toEqual({ itemBought: false, reason: "cannot-afford" });
  });

  it("fixes one cryochamber and registers the undo event", () => {
    const undoEvents = captureUndoEvents(game);
    const result = controller.buyItem({ visible: true }, null);

    expect(result).toEqual({ itemBought: true, reason: "paid-for" });
    expect(usedCry.val).toBe(2);
    expect(usedCry.on).toBe(2);
    expect(cry.val).toBe(1);
    expect(cry.on).toBe(1);
    expect(cry.calculateEffects).toHaveBeenCalled();
    const fixEvents = undoEvents.filter(
      ([, data]) => data.action === "fixCryochamber",
    );
    expect(fixEvents.length).toBe(1);
    expect(fixEvents[0][1]).toMatchObject({ val: 1 });
  });

  it("fixes nothing when chronoforge is not researched", () => {
    game.workshop.get.mockImplementation((name) => ({
      name,
      researched: false,
    }));
    const undoSpy = captureUndoEvents(game);
    const result = controller.buyItem({ visible: true }, null);

    expect(result).toEqual({ itemBought: false, reason: "not-enabled" });
    expect(usedCry.val).toBe(3);
    expect(undoSpy.length).toBe(0);
  });

  it("undoes fixes by turning cryochambers back into used ones", () => {
    cry.val = 2;
    cry.on = 2;
    usedCry.val = 1;
    usedCry.on = 1;
    usedCry.unlocked = false;

    const undone = controller.undoFixCryochambers(5);

    expect(undone).toBe(2); // clamped to the cryochamber count
    expect(usedCry.val).toBe(3);
    expect(usedCry.on).toBe(3);
    expect(usedCry.unlocked).toBe(true);
    expect(cry.val).toBe(0);
    expect(cry.on).toBe(0);
  });

  it("is visible when chronoforge is researched and used cryochambers exist", () => {
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(true);

    usedCry.val = 0;
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });
});
