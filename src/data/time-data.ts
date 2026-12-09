import type { RowState } from "./row-state";

type ChronoforgeUpgradeState = RowState<
  ChronoforgeUpgradeMetadata,
  "heat" | "calculateEffects" | "updateEffects"
>;

interface ChronoforgeUpgradeDef extends ChronoforgeUpgradeMetadata {
  action?(self: ChronoforgeUpgradeState, game: GamePage): void;
  updateEffects?(self: ChronoforgeUpgradeState, game: GamePage): void;
  calculateEffects?(self: ChronoforgeUpgradeState, game: GamePage): void;
}

interface VoidSpaceUpgradeDef extends VoidSpaceUpgradeMetadata {
  calculateEffects?(
    self: RowState<VoidSpaceUpgradeMetadata>,
    game: GamePage,
  ): void;
}

class TimeData {
  static createChronoforgeUpgrades(): ChronoforgeUpgradeDef[] {
    return [
      {
        name: "temporalBattery",
        label: $I("time.cfu.temporalBattery.label"),
        description: $I("time.cfu.temporalBattery.desc"),
        prices: [{ name: "timeCrystal", val: 5 }],
        effects: {
          temporalFluxMax: 750,
        },
        priceRatio: 1.25,
        unlocked: true,
      },
      {
        name: "blastFurnace",
        label: $I("time.cfu.blastFurnace.label"),
        description:
          $I("time.cfu.blastFurnace.desc") +
          "<br>" +
          $I("time.cfu.blastFurnace.desc2"),
        prices: [
          { name: "timeCrystal", val: 25 },
          { name: "relic", val: 5 },
        ],
        priceRatio: 1.25,
        tooltipNameMobile: true,
        effects: {
          heatPerTick: 0.02,
          heatMax: 100,
        },
        calculateEffects: function (self, game) {
          self.effects["heatMax"] = 100 + game.getEffect("heatMaxExpansion");
        },
        heat: 0,
        on: 0,
        isAutomationEnabled: false,
        action: function (self, game) {
          self.calculateEffects(self, game);

          if (self.isAutomationEnabled == null) {
            self.isAutomationEnabled = false;
          }

          if (self.on < self.val) {
            self.on = self.val;
          }
          const delay = game.time.getCFU("controlledDelay");
          if ((delay.delayTicks as number) > 0) {
            //Timer should count down even if automation is paused.
            //Not affected by Tempus Fugit.
            (delay.delayTicks as number) -= 1;
            return;
          }

          if (!self.on || !self.isAutomationEnabled) {
            return;
          }

          if (self.heat >= 100) {
            let limit = 5;
            //limit calculations needed per tick;
            //with fast shatter use shatterYearBoost from temporalPress instead
            const test_shatter = game.time.testShatter;
            if (
              game.time.getCFU("temporalPress").isAutomationEnabled &&
              test_shatter == 1
            ) {
              limit = Math.max(limit, game.getEffect("shatterYearBoost"));
            }
            let amt = Math.floor(self.heat / 100);
            if (amt > limit) {
              amt = limit;
            }
            self.heat -= 100 * amt;
            delay.delayTicks = delay.on; //Pause for a duration of 1 game-tick per active Controlled Delay
            //game.time.shatter(amt);
            if (test_shatter == 1) {
              game.time.shatterInGroupCycles(amt);
            }
            //else if(game.time.testShatter == 2) {game.time.shatterInCycles(amt);}
            //shatterInCycles is deprecated
            else {
              game.time.shatter(amt);
            }
          }
        },
        unlocks: {
          upgrades: ["tachyonModerator"],
          chronoforge: ["timeBoiler"],
        },
        unlocked: true,
      },
      {
        name: "timeBoiler",
        label: $I("time.cfu.timeBoiler.label"),
        description: $I("time.cfu.timeBoiler.desc"),
        prices: [{ name: "timeCrystal", val: 25000 }],
        priceRatio: 1.25,
        effects: {
          heatMaxExpansion: 10,
          energyConsumption: 1,
        },
        // TODO Actually "action" is almost always just updating effects (unclear from the name), better separate the 2 concerns: update effects (can be done several times per tick) and perform specific action (only once per tick!)
        // TODO Separation of concerns currently done only for AI Core, Time Boilers and Hydroponics (REQUIRED by non-proportional effect!), will be systematized later
        updateEffects: function (self, _game) {
          // TB #1: 10; Total:  10; Average: 10
          // TB #2: 30; Total:  40; Average: 20
          // TB #3: 50; Total:  90; Average: 30
          // TB #4: 90; Total: 160; Average: 40
          // etc.
          self.effects["heatMaxExpansion"] = 10 * self.on;
          self.effects["energyConsumption"] = self.on;
        },
        action: function (self, game) {
          self.updateEffects(self, game);
        },
        unlocked: false,
      },
      {
        name: "controlledDelay",
        label: $I("time.cfu.controlledDelay.label"),
        description:
          $I("time.cfu.controlledDelay.desc") +
          "<br>" +
          $I("time.cfu.controlledDelay.desc2"),
        prices: [
          { name: "timeCrystal", val: 1 },
          { name: "gear", val: 10 },
        ],
        priceRatio: 1, //Affordable scaling
        limitBuild: 25, //Hard-capped at 5 sec delay.
        calculateEffects: function (self, _game) {
          if (self.isAutomationEnabled == null) {
            //force non-null value
            self.isAutomationEnabled = false;
          }
        },
        delayTicks: 0,
        isAutomationEnabled: false,
        effects: {
          energyConsumption: 0.75,
        },
        unlocked: false,
      },
      {
        name: "temporalAccelerator",
        label: $I("time.cfu.temporalAccelerator.label"),
        description:
          $I("time.cfu.temporalAccelerator.desc") +
          "<br>" +
          $I("time.cfu.temporalAccelerator.desc2"),
        prices: [
          { name: "timeCrystal", val: 10 },
          { name: "relic", val: 1000 },
        ],
        priceRatio: 1.25,
        effects: {
          timeRatio: 0.05,
        },
        calculateEffects: function (self, game) {
          if (self.isAutomationEnabled === null) {
            self.isAutomationEnabled = game.time.testShatter == 1;
          }
          game.time.testShatter = self.isAutomationEnabled ? 1 : 0;
        },
        isAutomationEnabled: null,
        unlocked: true,
      },
      {
        name: "temporalImpedance",
        label: $I("time.cfu.temporalImpedance.label"),
        description: $I("time.cfu.temporalImpedance.desc"),
        prices: [
          { name: "timeCrystal", val: 100 },
          { name: "relic", val: 250 },
        ],
        priceRatio: 1.05,
        effects: {
          timeImpedance: 1000,
        },
        calculateEffects: function (self, game) {
          self.effects["timeImpedance"] = Math.round(
            1000 * (1 + game.getEffect("timeRatio")),
          );
        },
        unlocked: false,
      },
      {
        name: "ressourceRetrieval",
        label: $I("time.cfu.ressourceRetrieval.label"),
        description: $I("time.cfu.ressourceRetrieval.desc"),
        prices: [{ name: "timeCrystal", val: 1000 }],
        priceRatio: 1.3,
        limitBuild: 100,
        effects: {
          shatterTCGain: 0.01,
        },
        unlocked: false,
      },
      {
        name: "temporalPress",
        label: $I("time.cfu.temporalPress.label"),
        description: $I("time.cfu.temporalPress.desc"),
        prices: [
          { name: "timeCrystal", val: 100 },
          { name: "void", val: 10 },
        ],
        priceRatio: 1.1,
        //limitBuild: 0, let's just not
        effects: {
          shatterYearBoost: 0,
          energyConsumption: 5,
        },
        calculateEffects: function (self, game) {
          if (
            (game.challenges.getChallenge("1000Years").on as number) > 1 ||
            (game.religion.getTU("blazar").val as number) > 2
          ) {
            //Completing the challenge 2 or more times unlocks the automation feature
            self.description =
              $I("time.cfu.temporalPress.desc") +
              "<br>" +
              $I("time.cfu.temporalPress.desc.automation");
            if (self.isAutomationEnabled == null) {
              //force non-null value
              self.isAutomationEnabled = false;
            }
          } else {
            self.description = $I("time.cfu.temporalPress.desc");
            self.isAutomationEnabled = null;
          }

          self.effects["shatterYearBoost"] = self.isAutomationEnabled
            ? 5 * game.calendar.yearsPerCycle
            : game.calendar.yearsPerCycle; //25 or 5 currently
          //self.limitBuild = game.getEffect("temporalPressCap");
          self.priceRatio = Math.max(
            1.01,
            1.1 -
              (game.challenges.getChallenge("1000Years").on as number) * 0.001,
          ); //first 90 completions of 1000Years make priceRatio cheaper
        },
        isAutomationEnabled: null,
        unlocked: false,
      },
    ];
  }

  static createVoidspaceUpgrades(): VoidSpaceUpgradeDef[] {
    return [
      {
        name: "cryochambers",
        label: $I("time.vsu.cryochambers.label"),
        description: $I("time.vsu.cryochambers.desc"),
        prices: [
          { name: "karma", val: 1 },
          { name: "timeCrystal", val: 2 },
          { name: "void", val: 100 },
        ],
        priceRatio: 1.25,
        limitBuild: 0,
        breakIronWill: true,
        effects: {
          maxKittens: 1,
        },
        calculateEffects: function (self, game) {
          self.limitBuild =
            (game.bld.get("chronosphere").on as number) +
            game.getEffect("cryochamberSupport");
          self.on = Math.min(self.val, self.limitBuild);
        },
        unlocked: false,
        flavor: $I("time.vsu.cryochambers.flavor"),
      },
      {
        name: "usedCryochambers",
        label: $I("time.vsu.usedCryochambers.label"),
        description: $I("time.vsu.usedCryochambers.desc"),
        prices: [],
        fixPrices: [
          { name: "temporalFlux", val: 3000 },
          { name: "timeCrystal", val: 100 },
          { name: "void", val: 500 },
        ],
        priceRatio: 1.25,
        limitBuild: 0,
        effects: {},
        calculateEffects: function (self, game) {
          if (self.val > 0) {
            game.time.queue.unlockQueueSource("voidSpace");
          }
        },
        unlocked: false,
      },
      {
        name: "voidHoover",
        label: $I("time.vsu.voidHoover.label"),
        description: $I("time.vsu.voidHoover.desc"),
        prices: [
          { name: "antimatter", val: 1000 },
          { name: "timeCrystal", val: 10 },
          { name: "void", val: 250 },
        ],
        priceRatio: 1.25,
        effects: {
          temporalParadoxVoid: 1,
        },
        unlocked: false,
      },
      {
        name: "voidRift",
        label: $I("time.vsu.voidRift.label"),
        description: $I("time.vsu.voidRift.desc"),
        prices: [{ name: "void", val: 75 }],
        priceRatio: 1.3,
        effects: {
          umbraBoostRatio: 0.1,
          globalResourceRatio: 0.02,
        },
        unlocked: false,
      },
      {
        name: "chronocontrol",
        label: $I("time.vsu.chronocontrol.label"),
        description: $I("time.vsu.chronocontrol.desc"),
        prices: [
          { name: "temporalFlux", val: 3000 },
          { name: "timeCrystal", val: 30 },
          { name: "void", val: 500 },
        ],
        priceRatio: 1.25,
        effects: {
          temporalParadoxDay: 0,
          energyConsumption: 15,
        },
        calculateEffects: function (self, game) {
          self.effects["temporalParadoxDay"] =
            1 + game.getEffect("temporalParadoxDayBonus");
        },
        unlockScheme: {
          name: "vintage",
          threshold: 1,
        },
        unlocks: {
          upgrades: ["turnSmoothly"],
        },
        unlocked: false,
      },
      {
        name: "voidResonator",
        label: $I("time.vsu.voidResonator.label"),
        description: $I("time.vsu.voidResonator.desc"),
        prices: [
          { name: "timeCrystal", val: 1000 },
          { name: "relic", val: 10000 },
          { name: "void", val: 50 },
        ],
        priceRatio: 1.25,
        effects: {
          voidResonance: 0.1,
        },
        unlocked: false,
      },
    ];
  }
}

window.TimeData = TimeData;

export default TimeData;
