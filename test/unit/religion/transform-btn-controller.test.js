// Unit tests for the religion-tab button controllers: Praise, ResetFaith,
// Transcend, Ziggurat, and the unicorn-sacrifice Transform controller.
import { classes, com } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";

describe("com.nuclearunicorn.game.ui.PraiseBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame({
      religion: {
        id: 2,
        faithRatio: 0,
        getApocryphaBonus: jest.fn(() => 0.1234),
        getRU: jest.fn(() => ({ on: false })),
        praise: jest.fn(),
      },
    });
    controller = new com.nuclearunicorn.game.ui.PraiseBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.PraiseBtnController");
  });

  it("shows the plain name while the faith ratio is zero", () => {
    const name = controller.getName({ options: {} });
    expect(name).toBe("$religion.praiseBtn.label$");
  });

  it("appends the apocrypha progress once faith starts accumulating", () => {
    game.religion.faithRatio = 0.5;
    const name = controller.getName({ options: {} });
    expect(name).toContain("$religion.praiseBtn.label$");
    expect(name).toContain("%]");
  });

  it("describes the praise action", () => {
    expect(controller.getDescription({ options: {} })).toBe(
      "$religion.praiseBtn.desc$",
    );
  });

  it("praises the sun on click", () => {
    controller.clickHandler({}, {});
    expect(game.religion.praise).toHaveBeenCalledTimes(1);
  });
});

describe("com.nuclearunicorn.game.ui.ResetFaithBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame({
      religion: {
        id: 2,
        transcendenceTier: 3,
        getRU: jest.fn((name) => ({ name, on: false })),
        resetFaith: jest.fn(),
      },
    });
    controller = new com.nuclearunicorn.game.ui.ResetFaithBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.ResetFaithBtnController");
  });

  it("labels the button without a multiplier when transcendence is off", () => {
    game.religion.getRU.mockImplementation((name) => ({
      name,
      on: name === "apocripha",
    }));
    const name = controller.getName({ options: {} });
    expect(name).toContain("$religion.adoreBtn.label$");
    expect(name).not.toContain("×16");
  });

  it("labels the button with the squared-tier multiplier when transcendence is on", () => {
    game.religion.getRU.mockImplementation((name) => ({
      name,
      on: true,
    }));
    const name = controller.getName({ options: {} });
    expect(name).toContain("×16"); // (3+1)^2
  });

  it("describes the adore action", () => {
    expect(controller.getDescription({ options: {} })).toBe(
      "$religion.adoreBtn.desc$",
    );
  });

  it("adores the galaxy on click", () => {
    controller.clickHandler({}, {});
    expect(game.religion.resetFaith).toHaveBeenCalledWith(1.01, true);
  });

  it("is visible only when apocripha is active", () => {
    const model = {};
    game.religion.getRU.mockImplementation((name) => ({
      name,
      on: name === "apocripha",
    }));
    controller.updateVisible(model);
    expect(model.visible).toBe(true);

    game.religion.getRU.mockImplementation((name) => ({ name, on: false }));
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });
});

describe("com.nuclearunicorn.game.ui.TranscendBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame({
      religion: {
        id: 2,
        transcendenceTier: 2,
        _getTranscendNextPrice: jest.fn(() => 1e9),
        getRU: jest.fn(() => ({ on: true })),
        transcend: jest.fn(),
        transcendenceUpgrades: [
          { name: "blackObelisk", tier: 1, unlocked: false },
          { name: "blackNexus", tier: 3, unlocked: false },
        ],
      },
      opts: {
        batchSize: 10,
        noConfirm: true,
        highlightUnavailable: true,
      },
    });
    controller = new com.nuclearunicorn.game.ui.TranscendBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.TranscendBtnController");
  });

  it("appends the transcendence tier once the player has transcended", () => {
    const name = controller.getName({ options: {} });
    expect(name).toBe("$religion.transcendBtn.label$ [2]");
  });

  it("leaves the name bare before the first transcendence", () => {
    game.religion.transcendenceTier = 0;
    const name = controller.getName({ options: {} });
    expect(name).toBe("$religion.transcendBtn.label$");
  });

  it("describes the transcend action", () => {
    expect(controller.getDescription({ options: {} })).toBe(
      "$religion.transcendBtn.desc$",
    );
  });

  it("transcends and unlocks tier-gated upgrades on click", () => {
    controller.clickHandler({}, {});
    expect(game.religion.transcend).toHaveBeenCalledTimes(1);
    expect(game.religion.transcendenceUpgrades[0].unlocked).toBe(true);
    expect(game.religion.transcendenceUpgrades[1].unlocked).toBe(false);
  });

  it("enables the button while the next price is finite", () => {
    const model = {};
    controller.updateEnabled(model);
    expect(model.enabled).toBe(true);
  });

  it("disables the button and flags it limited once the price reaches infinity", () => {
    game.religion._getTranscendNextPrice.mockReturnValue(Infinity);
    const model = {};
    controller.updateEnabled(model);
    expect(model.enabled).toBe(false);
    expect(model.highlightUnavailable).toBe(true);
    expect(model.resourceIsLimited).toBe(true);
  });

  it("is visible only when the transcendence upgrade is active", () => {
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(true);

    game.religion.getRU.mockReturnValue({ on: false });
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });
});

describe("com.nuclearunicorn.game.ui.ZigguratBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    controller = new com.nuclearunicorn.game.ui.ZigguratBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.ZigguratBtnController");
  });

  it("hides the tooltip name", () => {
    expect(controller.defaults().tooltipName).toBe(false);
  });
});

describe("classes.ui.religion.TransformBtnController", () => {
  let game;
  let controller;
  let unicorns;
  let tears;

  function controllerOpts() {
    return {
      gainMultiplier: jest.fn(() => 1),
      gainedResource: "tears",
      overcapMsgID: "religion.sacrificeBtn.sacrifice.msg.overcap",
      logTextID: "religion.sacrificeBtn.sacrifice.msg",
      logfilterID: "unicornSacrifice",
    };
  }

  beforeEach(() => {
    unicorns = {
      name: "unicorns",
      title: "Unicorns",
      value: 5000,
      maxValue: 0,
    };
    tears = { name: "tears", title: "Tears", value: 0, maxValue: 100 };
    game = createFakeGame({
      religion: { id: 2 },
      resPool: {
        get: jest.fn((name) => (name === "unicorns" ? unicorns : tears)),
        hasRes: jest.fn(() => true),
        isStorageLimited: jest.fn(() => false),
        addResEvent: jest.fn(),
        payPrices: jest.fn(),
        resources: [],
      },
      bld: { get: jest.fn(), refineCatnip: jest.fn() },
      stats: { getStat: jest.fn(() => ({ val: 0 })) },
      getEffect: jest.fn(() => 0),
    });
    game.opts.showNonApplicableButtons = true;
    controller = new classes.ui.religion.TransformBtnController(
      game,
      controllerOpts(),
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.religion.TransformBtnController");
  });

  describe("buyItem", () => {
    it("transforms one batch of unicorns into tears", () => {
      const model = {
        options: { prices: [{ name: "unicorns", val: 500 }] },
        enabled: true,
        prices: [{ name: "unicorns", val: 500 }],
      };
      const result = controller.buyItem(model, {});

      expect(result).toEqual({ itemBought: true, reason: "paid-for" });
      expect(game.resPool.addResEvent).toHaveBeenCalledWith("unicorns", -500);
      expect(game.resPool.addResEvent).toHaveBeenCalledWith("tears", 1);
    });

    it("refuses to transform when unaffordable", () => {
      unicorns.value = 100;
      const model = {
        options: { prices: [{ name: "unicorns", val: 500 }] },
        enabled: true,
        prices: [{ name: "unicorns", val: 500 }],
      };
      const result = controller.buyItem(model, {});

      expect(result).toEqual({ itemBought: false, reason: "cannot-afford" });
    });

    it("refuses a disabled model without touching the pool", () => {
      const model = {
        options: { prices: [{ name: "unicorns", val: 500 }] },
        enabled: false,
        prices: [{ name: "unicorns", val: 500 }],
      };
      const result = controller.buyItem(model, {});

      expect(result).toEqual({ itemBought: false, reason: "not-enabled" });
    });

    it("transforms a bigger batch on shift-click", () => {
      unicorns.value = 2e6;
      const model = {
        options: { prices: [{ name: "unicorns", val: 100 }] },
        enabled: true,
        prices: [{ name: "unicorns", val: 100 }],
      };
      controller.buyItem(model, { shiftKey: true });

      expect(game.resPool.addResEvent).toHaveBeenCalledWith(
        "unicorns",
        -1000000,
      );
      expect(game.resPool.addResEvent).toHaveBeenCalledWith("tears", 10000);
    });

    it("transforms a batch of opts.batchSize on ctrl-click", () => {
      unicorns.value = 1e6;
      const model = {
        options: { prices: [{ name: "unicorns", val: 100 }] },
        enabled: true,
        prices: [{ name: "unicorns", val: 100 }],
      };
      controller.buyItem(model, { ctrlKey: true });

      expect(game.resPool.addResEvent).toHaveBeenCalledWith("unicorns", -1000);
    });
  });

  describe("_transform", () => {
    it("returns false without side effects when the price exceeds the stock", () => {
      unicorns.value = 100;
      const model = {
        prices: [{ name: "unicorns", val: 500 }],
      };
      expect(controller._transform(model, 1)).toBe(false);
      expect(game.resPool.addResEvent).not.toHaveBeenCalled();
    });

    it("credits the gained resource through addResEvent", () => {
      game.resPool.addResEvent.mockImplementation((name, delta) =>
        name === "tears" ? delta : -delta,
      );
      const model = {
        prices: [{ name: "unicorns", val: 250 }],
      };
      expect(controller._transform(model, 2)).toBe(true);
      expect(game.resPool.addResEvent).toHaveBeenCalledWith("tears", 2);
    });

    it("marks the overcap when the gained resource hits its cap", () => {
      game.bld.cathPollution = 0;
      tears.maxValue = 100;
      game.resPool.addResEvent.mockImplementation((name, delta) =>
        name === "tears" ? 0 : -delta,
      );
      game.getEffect.mockReturnValue(0.5);
      const model = {
        prices: [{ name: "unicorns", val: 1 }],
      };
      expect(controller._transform(model, 2)).toBe(true);
      // overcap pollution added: (2 gained-attempted) * 0.5
      expect(game.bld.cathPollution).toBeCloseTo(1);
    });
  });

  describe("transform / transformFixed", () => {
    it("divides the affordable count by the divider", () => {
      const model = {
        enabled: true,
        prices: [{ name: "unicorns", val: 100 }],
      };
      controller.transformFixed(model, 0, null, (bought, res) => {
        expect(bought).toBe(false);
        expect(res).toEqual({ reason: "cannot-afford" });
      });
    });

    it("reports success through the callback", () => {
      const model = {
        prices: [{ name: "unicorns", val: 100 }],
      };
      controller.transformFixed(model, 3, null, (bought, res) => {
        expect(bought).toBe(true);
        expect(res).toEqual({ reason: "paid-for" });
      });
    });
  });

  describe("getLinks", () => {
    it("returns the all, half, and fifth links in render order", () => {
      const model = controller.fetchModel({
        prices: [{ name: "unicorns", val: 100 }],
      });

      expect(controller.getLinks(model)).toEqual([
        model.allLink,
        model.halfLink,
        model.fifthLink,
      ]);
    });
  });
});

describe("classes.ui.religion.SacrificeUnicornBtnController", () => {
  let game;
  let controller;
  let statStore;

  beforeEach(() => {
    statStore = { val: 0 };
    game = createFakeGame({
      bld: {
        get: jest.fn((name) => ({ on: name === "ziggurat" ? 4 : 0 })),
      },
      stats: {
        getStat: jest.fn(() => statStore),
      },
    });
    controller = new classes.ui.religion.SacrificeUnicornBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.religion.SacrificeUnicornBtnController");
  });

  it("owns the sacrifice name, description, and prices", () => {
    const model = controller.fetchModel({});
    expect(model.name).toBe("$religion.sacrificeBtn.label$");
    expect(model.description).toBe("$religion.sacrificeBtn.desc$");
    expect(model.prices).toEqual([{ name: "unicorns", val: 2500 }]);
  });

  it("gains tears scaled by the ziggurat count", () => {
    expect(controller.controllerOpts.gainedResource).toBe("tears");
    expect(controller.controllerOpts.gainMultiplier.call(controller)).toBe(4);
  });

  it("counts sacrificed unicorns through the stat on gain", () => {
    controller.controllerOpts.applyAtGain.call(controller, 2500);
    expect(statStore.val).toBe(2500);
  });

  it("uses the sacrifice log, filter, and overcap message ids", () => {
    expect(controller.controllerOpts.logTextID).toBe(
      "religion.sacrificeBtn.sacrifice.msg",
    );
    expect(controller.controllerOpts.logfilterID).toBe("unicornSacrifice");
    expect(controller.controllerOpts.overcapMsgID).toBe(
      "religion.sacrificeBtn.sacrifice.msg.overcap",
    );
  });
});

describe("classes.ui.religion.SacrificeAlicornsBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    controller = new classes.ui.religion.SacrificeAlicornsBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.religion.SacrificeAlicornsBtnController");
  });

  it("owns the alicorn sacrifice name, description, and prices", () => {
    const model = controller.fetchModel({});
    expect(model.name).toBe("$religion.sacrificeAlicornsBtn.label$");
    expect(model.description).toBe("$religion.sacrificeAlicornsBtn.desc$");
    expect(model.prices).toEqual([{ name: "alicorn", val: 25 }]);
  });

  it("gains time crystals boosted by the tc refine ratio", () => {
    game.getEffect.mockReturnValue(0.5);
    expect(controller.controllerOpts.gainedResource).toBe("timeCrystal");
    expect(controller.controllerOpts.gainMultiplier.call(controller)).toBe(1.5);
  });

  it("unlocks the alicorn-scaled ziggurat upgrades on gain", () => {
    controller.controllerOpts.applyAtGain.call(controller, 0);
    expect(game.upgrade).toHaveBeenCalledWith({
      zigguratUpgrades: ["skyPalace", "unicornUtopia", "sunspire"],
    });
  });

  it("uses the alicorn sacrifice log ids", () => {
    expect(controller.controllerOpts.logTextID).toBe(
      "religion.sacrificeAlicornsBtn.sacrifice.msg",
    );
    expect(controller.controllerOpts.logfilterID).toBe("alicornSacrifice");
  });

  it("is visible while alicorns remain and time crystals are unlocked", () => {
    jest.spyOn(controller, "hasResources").mockReturnValue(false);
    game.resPool.get.mockImplementation((name) =>
      name === "alicorn"
        ? { value: 1, maxValue: 1000, unlocked: true }
        : { value: 0, maxValue: 1000, unlocked: true },
    );
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(true);
  });

  it("is hidden without alicorns or the price covered", () => {
    jest.spyOn(controller, "hasResources").mockReturnValue(false);
    game.resPool.get.mockImplementation((name) =>
      name === "alicorn"
        ? { value: 0, maxValue: 1000, unlocked: true }
        : { value: 0, maxValue: 1000, unlocked: false },
    );
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });
});

describe("classes.ui.religion.RefineTCBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame({
      religion: {
        id: 2,
        getZU: jest.fn(() => ({
          getEffectiveValue: jest.fn(() => 2),
        })),
      },
    });
    controller = new classes.ui.religion.RefineTCBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.religion.RefineTCBtnController");
  });

  it("owns the refine name, description, and prices", () => {
    const model = controller.fetchModel({});
    expect(model.name).toBe("$religion.refineTCsBtn.label$");
    expect(model.description).toBe("$religion.refineTCsBtn.desc$");
    expect(model.prices).toEqual([{ name: "timeCrystal", val: 25 }]);
  });

  it("gains relics scaled by the refine ratio and black pyramid", () => {
    game.getEffect.mockReturnValue(0.5);
    expect(controller.controllerOpts.gainedResource).toBe("relic");
    expect(controller.controllerOpts.gainMultiplier.call(controller)).toBe(2);
  });

  it("uses the tc refine log ids", () => {
    expect(controller.controllerOpts.logTextID).toBe(
      "religion.refineTCsBtn.refine.msg",
    );
    expect(controller.controllerOpts.logfilterID).toBe("tcRefine");
  });

  it("is visible while the price is covered", () => {
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(true);

    jest.spyOn(controller, "hasResources").mockReturnValue(false);
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });
});
