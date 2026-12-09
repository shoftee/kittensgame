import { TabManager } from "./TabManager";
import { QueueManager } from "./QueueManager";
import type { RowState } from "../data/row-state";
import { ChronoforgeBtnController } from "../components/time/ChronoforgeBtnController";
import { VoidSpaceBtnController } from "../components/time/VoidSpaceBtnController";
import { FixCryochamberBtnController } from "../components/time/FixCryochamberBtnController";
import TimeData from "../data/time-data";

const buildingSensitiveVoidUpgrades: Record<string, VoidSpaceUpgradeName[]> = {
  chronosphere: ["cryochambers"],
};

const transcendenceUpgradeSensitiveChronoforgeUpgrades: Record<
  string,
  ChronoforgeUpgradeName[]
> = {
  blazar: ["temporalImpedance", "temporalPress"],
};

const zigguratUpgradeSensitiveChronoforgeUpgrades: Record<
  string,
  ChronoforgeUpgradeName[]
> = {
  blackPyramid: ["temporalImpedance"],
};

const chronoforgeUpgradeSensitiveChronoforgeUpgrades: Record<
  string,
  ChronoforgeUpgradeName[]
> = {
  timeBoiler: ["blastFurnace"],
  temporalAccelerator: ["temporalImpedance"],
};

const challengeSensitiveChronoforgeUpgrades: Record<
  string,
  ChronoforgeUpgradeName[]
> = {
  "1000Years": ["temporalPress"],
};

export class TimeManager extends TabManager {
  testShatter: number;
  flux: number;
  heat: number;
  isAccelerated: boolean;
  timestamp: number | null;
  chronoforgeUpgrades: ChronoforgeUpgradeMetadata[];
  voidspaceUpgrades: VoidSpaceUpgradeMetadata[];
  queue: QueueManager;

  constructor(game: GamePage) {
    super();

    this.game = game;

    subscribe("science/policyResearched", this.onPolicyResearched.bind(this));
    subscribe("buildings/buildingChanged", this.onBuildingChanged.bind(this));
    subscribe(
      "religion/transcendenceUpgradeChanged",
      this.onTranscendenceUpgradeChanged.bind(this),
    );
    subscribe(
      "religion/zigguratUpgradeChanged",
      this.onZigguratUpgradeChanged.bind(this),
    );
    subscribe(
      "time/chronoforgeUpgradeChanged",
      this.onChronoforgeUpgradeChanged.bind(this),
    );
    subscribe(
      "challenges/challengeChanged",
      this.onChallengeChanged.bind(this),
    );

    this.testShatter = 0; //0 is current function call, 1 is shatterInGroupCycles, 2 is shatterInCycles (deprecated)
    /*
     * Amount of years skipped by CF time jumps
     */
    this.flux = 0;

    //should not be visible to player other than on time tab
    this.heat = 0;
    this.isAccelerated = false;

    this.timestamp = null; /*please don't move timestamp to resource*/

    this.chronoforgeUpgrades = TimeData.createChronoforgeUpgrades();

    this.voidspaceUpgrades = TimeData.createVoidspaceUpgrades();

    this.effectsBase = {
      heatPerTick: 0.01,
      heatMax: 100,
      temporalFluxMax: 60 * 10 * 5, //10 minutes (5 == this.game.ticksPerSecond)
    };

    this.registerMeta(false, this.chronoforgeUpgrades, {
      //Custom provider: Don't count effects of Temporal Presses if we haven't researched Chronoforge yet.
      //If TPs are carried over, they can make Energy challenges harder for no good reason.
      getEffect: function (cfu, effectName) {
        if (!game.workshop.get("chronoforge").researched) {
          return 0;
        }
        return cfu.effects ? cfu.effects[effectName] * (cfu.on as number) : 0;
      },
    });
    this.registerMeta("stackable", this.voidspaceUpgrades, null);
    this.setEffectsCachedExisting();
    this.queue = new QueueManager(game);
  }

  onPolicyResearched(name: string): void {
    if (name !== "cryochamberExtraction") {
      return;
    }
    //single use policy
    const usedCryochambers = this.getVSU("usedCryochambers");
    usedCryochambers.val += 1;
    usedCryochambers.on += 1;
  }

  onBuildingChanged(name: string): void {
    const voidUpgrades = buildingSensitiveVoidUpgrades[name];
    if (!voidUpgrades) {
      return;
    }
    this.game.updateCaches();
    for (const upgradeName of voidUpgrades) {
      const upgrade = this.getVSU(upgradeName);
      upgrade.calculateEffects?.(upgrade, this.game);
    }
    this.game.updateCaches();
  }

  onTranscendenceUpgradeChanged(name: string): void {
    const chronoUpgrades =
      transcendenceUpgradeSensitiveChronoforgeUpgrades[name];
    if (!chronoUpgrades) {
      return;
    }
    this.game.updateCaches();
    for (const upgradeName of chronoUpgrades) {
      const upgrade = this.getCFU(upgradeName);
      upgrade.calculateEffects?.(upgrade, this.game);
    }
    this.game.updateCaches();
  }

  onZigguratUpgradeChanged(name: string): void {
    const chronoUpgrades = zigguratUpgradeSensitiveChronoforgeUpgrades[name];
    if (!chronoUpgrades) {
      return;
    }
    this.game.updateCaches();
    for (const upgradeName of chronoUpgrades) {
      const upgrade = this.getCFU(upgradeName);
      upgrade.calculateEffects?.(upgrade, this.game);
    }
    this.game.updateCaches();
  }

  onChronoforgeUpgradeChanged(name: string): void {
    const chronoUpgrades = chronoforgeUpgradeSensitiveChronoforgeUpgrades[name];
    if (!chronoUpgrades) {
      return;
    }
    this.game.updateCaches();
    for (const upgradeName of chronoUpgrades) {
      const upgrade = this.getCFU(upgradeName);
      upgrade.calculateEffects?.(upgrade, this.game);
    }
    this.game.updateCaches();
  }

  onChallengeChanged(name: string): void {
    const chronoUpgrades = challengeSensitiveChronoforgeUpgrades[name];
    if (!chronoUpgrades) {
      return;
    }
    this.game.updateCaches();
    for (const upgradeName of chronoUpgrades) {
      const upgrade = this.getCFU(upgradeName);
      upgrade.calculateEffects?.(upgrade, this.game);
    }
    this.game.updateCaches();
  }

  save(saveData: SaveData): void {
    saveData.time = {
      timestamp: this.game.pauseTimestamp || Date.now(),
      flux: this.flux,
      heat: this.heat,
      testShatter: this.testShatter, //temporary
      isAccelerated: this.isAccelerated,
      cfu: this.filterMetadata(this.chronoforgeUpgrades, [
        "name",
        "val",
        "on",
        "heat",
        "delayTicks",
        "unlocked",
        "isAutomationEnabled",
      ]),
      vsu: this.filterMetadata(this.voidspaceUpgrades, ["name", "val", "on"]),
      queueItems: this.queue.queueItems,
      queueSources: this.queue.queueSources,
    };
    this._forceChronoFurnaceStop(saveData.time.cfu);
  }

  _forceChronoFurnaceStop(cfuSave: FilteredMetadata[]): void {
    for (let i = 0; i < cfuSave.length; i++) {
      const upgrade = cfuSave[i];
      if (upgrade.name == "blastFurnace") {
        upgrade.isAutomationEnabled = false;
        return;
      }
    }
  }

  load(saveData: SaveData): void {
    if (!saveData["time"]) {
      return;
    }

    this.flux = saveData["time"].flux || 0;
    this.heat = saveData["time"].heat || 0;
    this.testShatter = saveData["time"].testShatter || 0; //temporary
    this.isAccelerated = saveData["time"].isAccelerated || false;
    this.loadMetadata(
      this.chronoforgeUpgrades,
      saveData.time.cfu,
      "chronoforgeUpgrades",
    );
    this.loadMetadata(
      this.voidspaceUpgrades,
      saveData.time.vsu,
      "voidspaceUpgrades",
    );

    this.getCFU("timeBoiler").unlocked = this.getCFU("blastFurnace").val > 0;

    if (saveData.time.usedCryochambers) {
      //after reset
      this.loadMetadata(
        this.voidspaceUpgrades,
        saveData.time.usedCryochambers,
        "usedCryochambers",
      );
    }

    if (this.getVSU("usedCryochambers").val > 0) {
      this.getVSU("usedCryochambers").unlocked = true;
    }

    console.log("restored save data timestamp as", saveData["time"].timestamp);
    const ts = saveData["time"].timestamp || Date.now();

    this.gainTemporalFlux(ts);
    this.timestamp = ts;
    this.queue.queueItems = saveData["time"].queueItems || [];
    this.queue.queueSources =
      saveData["time"].queueSources || this.queue.queueSourcesDefault;
    if (
      !Object.keys(this.queue.queueSources).length ||
      typeof this.queue.queueSources["buildings"] != "boolean"
    ) {
      this.queue.queueSources = this.queue.queueSourcesDefault;
    }
    this.queue.alphabeticalSort = saveData["time"].queueAlphabeticalSort;
    for (const i in this.queue.queueSourcesDefault) {
      if (this.queue.queueSources[i] === undefined) {
        this.queue.queueSources[i] = this.queue.queueSourcesDefault[i];
      }
    }

    this.queue.updateQueueSourcesArr();

    //TODO: move me to UI
    /*if(!this.game.getFeatureFlag("QUEUE")){
            $("#queueLink").hide();
        }*/
  }

  gainTemporalFlux(timestamp: number): void {
    if (!this.game.science.get("calendar").researched) {
      return;
    }

    const now = Date.now();
    const delta = now - (timestamp || 0);
    if (delta <= 0) {
      return;
    }

    // Update temporalFluxMax from values loaded
    this.game.updateCaches();
    this.game.resPool.updateMaxValueByName("temporalFlux");

    const temporalAccelerator = this.getCFU("temporalAccelerator");
    const energyRatio =
      1 + temporalAccelerator.val * temporalAccelerator.effects["timeRatio"];
    const temporalFluxGained = Math.round(
      (delta / (60 * 1000)) * (this.game.ticksPerSecond * energyRatio),
    ); // 5 every 60 seconds

    const temporalFluxAdded = this.game.resPool.addResEvent(
      "temporalFlux",
      temporalFluxGained,
    );

    const bonusSeconds = Math.floor(
      temporalFluxAdded / this.game.ticksPerSecond,
    );
    if (bonusSeconds > 0) {
      this.game.msg($I("time.redshift.temporalFlux", [bonusSeconds]));
    }
  }

  resetState(): void {
    this.isAccelerated = false;

    this.timestamp = Date.now();
    this.flux = 0;
    this.heat = 0;

    for (let i = 0; i < this.chronoforgeUpgrades.length; i++) {
      const bld = this.chronoforgeUpgrades[i];
      this.resetStateStackable(bld);
    }
    for (let i = 0; i < this.voidspaceUpgrades.length; i++) {
      const vsu = this.voidspaceUpgrades[i];
      this.resetStateStackable(vsu);
    }

    this.queue.resetState();
  }

  update(): void {
    if (this.isAccelerated && this.game.resPool.get("temporalFlux").value > 0) {
      this.game.resPool.addResEvent("temporalFlux", -1);
    }
    if (!this.game.resPool.get("temporalFlux").value) {
      this.isAccelerated = false;
    }

    //if we have spare chronoheat
    if (this.heat > 0) {
      const perTick = Math.min(this.game.getEffect("heatPerTick"), this.heat);
      const efficiency = 1 + this.game.getEffect("heatEfficiency");
      this.getCFU("blastFurnace").heat += perTick * efficiency;
      this.heat -= perTick;
      if (this.heat < 0) {
        this.heat = 0;
      }
    }

    for (const i in this.chronoforgeUpgrades) {
      const cfu = this.chronoforgeUpgrades[i];
      if (cfu.action) {
        cfu.action(cfu, this.game);
      }
    }
    this.calculateRedshift();
  }

  updateQueue(): void {
    if (this.game.getFeatureFlag("QUEUE")) {
      this.queue.update();

      //TODO: use dedicated flag for queue tab
      if (this.game.isMobile()) {
        this.game.queueTab?.update();
      }
    }
  }

  applyRedshift(daysOffset: number, ignoreCalendar?: boolean): number {
    //populate cached per tickValues
    this.game.resPool.update();
    this.game.space.update(); // Need to recalc effects based on proper max antimatter
    this.game.updateResources();
    const resourceLimits = this.game.resPool.fastforward(daysOffset);

    let numberEvents = 0;
    if (!ignoreCalendar) {
      numberEvents = this.game.calendar.fastForward(daysOffset);
    }
    this.game.bld.fastforward(daysOffset);
    this.game.workshop.fastforward(daysOffset);
    this.game.village.fastforward(daysOffset);
    this.game.space.fastforward(daysOffset);
    this.game.religion.fastforward(daysOffset);

    this.game.resPool.enforceLimits(resourceLimits);

    // Transfer chronoheat to the forge
    if (this.heat > 0) {
      //if we have spare chronoheat
      const perTickHeatTransfer = this.game.getEffect("heatPerTick");
      const heatAttemptTransfer =
        daysOffset * this.game.calendar.ticksPerDay * perTickHeatTransfer;
      const heatTransfer = Math.min(this.heat, heatAttemptTransfer);
      const blastFurnace = this.getCFU("blastFurnace");
      const efficiency = 1 + this.game.getEffect("heatEfficiency");
      blastFurnace.heat += heatTransfer * efficiency;
      this.heat -= heatTransfer;

      // Shatter time crystals from the heated forge
      if (
        blastFurnace.on &&
        blastFurnace.isAutomationEnabled &&
        blastFurnace.heat >= 100
      ) {
        const amt = Math.floor(blastFurnace.heat / 100);
        blastFurnace.heat -= 100 * amt;
        //this.shatter(amt);
        if (this.testShatter == 1) {
          this.shatterInGroupCycles(amt);
        }
        //else if(this.testShatter == 2) {this.shatterInCycles(amt);}
        //shatterInCycles is deprecated
        else {
          this.shatter(amt);
        }
      }
    }
    return numberEvents;
  }

  calculateRedshift(): void {
    const isRedshiftEnabled = this.game.isMobile()
      ? true
      : this.game.opts.enableRedshift;

    const currentTimestamp = Date.now();
    const delta = isRedshiftEnabled
      ? currentTimestamp - (this.timestamp as number)
      : 0;
    //console.log("redshift delta:", delta, "old ts:", this.timestamp, "new timestamp:", currentTimestamp);

    this.timestamp = currentTimestamp;
    if (delta <= 0) {
      return;
    }
    let daysOffset = Math.round(delta / 2000);

    /*avoid shift because of UI lags*/
    if (daysOffset < 3) {
      return;
    }

    const maxYears =
      this.game.calendar.year >= 1000 ||
      this.game.resPool.get("paragon").value > 0
        ? 40
        : 10;
    const offset =
      this.game.calendar.daysPerSeason *
      this.game.calendar.seasonsPerYear *
      maxYears;
    let numberEvents = 0;
    //limit redshift offset by 1 year
    if (daysOffset > offset) {
      daysOffset = offset;
    }
    if (this.game.getFeatureFlag("QUEUE_REDSHIFT")) {
      //console.log( "Calculating queue redshift for the following queue:", this.queue.queueItems );
      let result = this.queue.getFirstItemEtaDay();
      let daysOffsetLeft = daysOffset;
      const redshiftQueueWorked = true;
      if (!result[1]) {
        numberEvents = this.applyRedshift(daysOffsetLeft, true);
        daysOffsetLeft = 0;
      }
      while (daysOffsetLeft > 0) {
        result = this.queue.getFirstItemEtaDay();
        if (!result[1]) {
          this.applyRedshift(daysOffsetLeft, true);
          daysOffsetLeft = 0;
          break;
        }
        if (result[1] && redshiftQueueWorked) {
          let daysNeeded = result[0]; // + 5; //let's have a little bit more days in case steamwork automation messes things up.
          if (daysNeeded < 1) {
            //There are legitimate cases in which the number of days needed would be less than 1.
            //However, if we were to allow daysNeeded to be 0, there'd be risk of an infinite loop,
            //so we set the minimum value to 1.
            //console.log( "Estimated days needed for queue item", this.queue.queueItems[ 0 ], "is too small; setting to a minimum value." );
            daysNeeded = 1;
          }
          daysNeeded /=
            this.game.calendar.daysPerSeason *
            this.game.calendar.seasonsPerYear;
          daysNeeded = Math.ceil(daysNeeded);
          daysNeeded *=
            this.game.calendar.daysPerSeason *
            this.game.calendar.seasonsPerYear;
          if (daysNeeded > daysOffsetLeft) {
            this.applyRedshift(daysOffsetLeft, true);
            daysOffsetLeft = 0;
            this.queue.update();
            break;
          }
          this.applyRedshift(daysNeeded, true);
          daysOffsetLeft -= daysNeeded;
          this.queue.update();
          /*if (!redshiftQueueWorked){
                        console.warn("Redshift queue failed to build", this.queue.queueItems[0]);
                    }*/
        } else {
          this.applyRedshift(daysOffsetLeft, true);
          daysOffsetLeft = 0;
        }
      }
      numberEvents = this.game.calendar.fastForward(daysOffset);
      //console.log( "Queue redshift calculations finished.  This is the new queue:", this.queue.queueItems );
    } else {
      numberEvents = this.applyRedshift(daysOffset);
    }

    this.game.msg(
      $I("time.redshift", [daysOffset]) +
        (numberEvents
          ? " " +
            $I("time.redshift.ext", [
              this.game.getDisplayValueExt(numberEvents),
            ])
          : ""),
    );
  }

  getCFU(id: "blastFurnace"): RowState<ChronoforgeUpgradeMetadata, "heat">;
  getCFU(id: ChronoforgeUpgradeName): RowState<ChronoforgeUpgradeMetadata>;
  getCFU(id: string): ChronoforgeUpgradeMetadata | undefined;
  getCFU(id: string): ChronoforgeUpgradeMetadata | undefined {
    return this.getMeta(id, this.chronoforgeUpgrades);
  }

  getVSU(id: VoidSpaceUpgradeName): RowState<VoidSpaceUpgradeMetadata>;
  getVSU(id: string): VoidSpaceUpgradeMetadata | undefined;
  getVSU(id: string): VoidSpaceUpgradeMetadata | undefined {
    return this.getMeta(id, this.voidspaceUpgrades);
  }

  shatter(amt: number): void {
    amt = amt || 1;

    const game = this.game;
    const cal = game.calendar;

    const routeSpeed = game.getEffect("routeSpeed") || 1;
    const shatterTCGain =
      game.getEffect("shatterTCGain") * (1 + game.getEffect("rrRatio"));
    const triggersOrderOfTheVoid = game.getEffect("voidResonance") > 0;

    const daysPerYear = cal.daysPerSeason * cal.seasonsPerYear;
    const remainingDaysInFirstYear =
      cal.daysPerSeason * (cal.seasonsPerYear - cal.season) - cal.day;
    cal.day = 0;
    cal.season = 0;

    for (let i = 0; i < amt; i++) {
      const remainingDaysInCurrentYear =
        i == 0 ? remainingDaysInFirstYear : daysPerYear;
      const remainingTicksInCurrentYear =
        remainingDaysInCurrentYear * cal.ticksPerDay;

      // Space ETA
      for (const j in game.space.planets) {
        const planet = game.space.planets[j];
        if (planet.unlocked && !planet.reached) {
          planet.routeDays = Math.max(
            0,
            planet.routeDays - remainingDaysInCurrentYear * routeSpeed,
          );
        }
      }

      // ShatterTC gain
      if (shatterTCGain > 0) {
        // XXX Partially duplicates resources#fastforward and #enforceLimits, some nice factorization is probably possible
        const limits: Record<string, number> = {};
        for (let j = 0; j < game.resPool.resources.length; j++) {
          const res = game.resPool.resources[j];
          limits[res.name] = Math.max(
            res.value,
            res.maxValue || Number.MAX_VALUE,
          );
          game.resPool.addRes(
            res,
            game.getResourcePerTick(res.name, true) *
              remainingTicksInCurrentYear *
              shatterTCGain,
            false,
            true,
          );
        }
        if (this.game.workshop.get("chronoEngineers").researched) {
          this.game.workshop.craftByEngineers(
            remainingTicksInCurrentYear * shatterTCGain,
          );
        }
        for (let j = 0; j < game.resPool.resources.length; j++) {
          const res = game.resPool.resources[j];
          res.value = Math.min(res.value, limits[res.name]);
        }
        game.bld.cacheCathPollutionPerTick();
        game.bld.cathPollutionFastForward(
          remainingTicksInCurrentYear * shatterTCGain,
        );
      }

      if (triggersOrderOfTheVoid) {
        game.religion.triggerOrderOfTheVoid(remainingTicksInCurrentYear);
      }

      // Calendar
      cal.year++;
      cal.onNewYear(i + 1 == amt);
    }

    if (amt == 1) {
      game.msg($I("time.tc.shatterOne"), "", "tcShatter");
    } else {
      game.msg($I("time.tc.shatter", [amt]), "", "tcShatter");
    }

    this.flux += amt - 1 + remainingDaysInFirstYear / daysPerYear;

    game.challenges.getChallenge("1000Years").unlocked = true;
    if (game.challenges.isActive("1000Years") && cal.year >= 1000) {
      game.challenges.researchChallenge("1000Years");
    }

    // Apply seasonEffect for the newSeason
    game.upgrade({
      buildings: ["pasture"],
    });
    this.updateQueue();
  }

  /* shatterInCycles does this:
    1) indepenently calculates space travel
    2) while there are still years left:
        2.1)calculates how many years are spent in left in this cycle
        2.2)produces resources as if that number of years was shattered for
        2.3)increases year number that number of years
        2.4)calculates production per millenia (more accurate for paragon production bonuses)
    3)calculates Millenium production
    4)calculates flux
    likely to be deprecated after shatterInGroupCycles is finished
       Note from another dev: it's deprecated already, so does that mean shatterInGroupCycles is finished now?
    */
  shatterInCycles(amt: number): void {
    amt = amt || 1;
    let maxYearsShattered = amt;

    const game = this.game;
    const cal = game.calendar;
    const endYear = cal.year + amt;

    const routeSpeed = game.getEffect("routeSpeed") || 1;
    const shatterTCGain =
      game.getEffect("shatterTCGain") * (1 + game.getEffect("rrRatio"));
    const triggersOrderOfTheVoid = game.getEffect("voidResonance") > 0;

    const daysPerYear = cal.daysPerSeason * cal.seasonsPerYear;
    let remainingDaysInFirstYear =
      cal.daysPerSeason * (cal.seasonsPerYear - cal.season) - cal.day;
    const remainingDaysInFirstYearSaved = remainingDaysInFirstYear;
    cal.day = 0;
    cal.season = 0;
    // Space ETA
    const remainingDays = remainingDaysInFirstYear + (amt - 1) * daysPerYear;
    for (const j in game.space.planets) {
      const planet = game.space.planets[j];
      if (planet.unlocked && !planet.reached) {
        planet.routeDays = Math.max(
          0,
          planet.routeDays - remainingDays * routeSpeed,
        );
      }
    }

    while (maxYearsShattered > 0) {
      const remainingYearsInCurrentCycle = Math.min(
        cal.yearsPerCycle - cal.cycleYear,
        maxYearsShattered,
      );
      const remainingDaysInCurrentCycle =
        (remainingYearsInCurrentCycle - 1) * daysPerYear +
        remainingDaysInFirstYear;
      const remainingTicksInCurrentCycle =
        remainingDaysInCurrentCycle * cal.ticksPerDay;

      // ShatterTC gain
      if (shatterTCGain > 0) {
        // XXX Partially duplicates resources#fastforward and #enforceLimits, some nice factorization is probably possible
        const limits: Record<string, number> = {};
        for (let j = 0; j < game.resPool.resources.length; j++) {
          const res = game.resPool.resources[j];
          limits[res.name] = Math.max(
            res.value,
            res.maxValue || Number.POSITIVE_INFINITY,
          );
          game.resPool.addRes(
            res,
            game.getResourcePerTick(res.name, true) *
              remainingTicksInCurrentCycle *
              shatterTCGain,
            false,
            true,
          );
        }
        if (this.game.workshop.get("chronoEngineers").researched) {
          this.game.workshop.craftByEngineers(
            remainingTicksInCurrentCycle * shatterTCGain,
          );
        }
        for (let j = 0; j < game.resPool.resources.length; j++) {
          const res = game.resPool.resources[j];
          res.value = Math.min(res.value, limits[res.name]);
        }
        game.bld.cacheCathPollutionPerTick();
        game.bld.cathPollutionFastForward(
          remainingTicksInCurrentCycle * shatterTCGain,
        );
      }

      if (triggersOrderOfTheVoid) {
        game.religion.triggerOrderOfTheVoid(remainingTicksInCurrentCycle);
      }

      // Calendar
      cal.year += remainingYearsInCurrentCycle;
      cal.onNewYears(endYear == cal.year, remainingYearsInCurrentCycle, false);
      cal.calculateMilleniumProduction(
        cal.getMilleniaChanged(
          cal.year - remainingYearsInCurrentCycle,
          cal.year,
        ),
      );
      maxYearsShattered -= remainingYearsInCurrentCycle;
      remainingDaysInFirstYear = cal.daysPerSeason * cal.seasonsPerYear;
    }
    if (amt == 1) {
      game.msg($I("time.tc.shatterOne"), "", "tcShatter");
    } else {
      game.msg($I("time.tc.shatter", [amt]), "", "tcShatter");
    }
    this.flux += amt - 1 + remainingDaysInFirstYearSaved / daysPerYear;

    game.challenges.getChallenge("1000Years").unlocked = true;
    if (game.challenges.isActive("1000Years") && cal.year >= 1000) {
      game.challenges.researchChallenge("1000Years");
    }
    // Apply seasonEffect for the newSeason
    this.game.upgrade({
      buildings: ["pasture"],
    });
    this.updateQueue();
  }

  /*
    shatterInGroupCycles does this:
    1) indepenently calculates space travel
    2) calculates how many years are spent in each cycle (optimised for amt%50 == 0)
    3)while there are still years left:
        3.1) produces resources as if that number of years was shattered for
        3.2) increases year number by min of years till next cycle and years left to shatter
    4)calculates Millenium production
    5)calculates flux
    */
  shatterInGroupCycles(amt: number): void {
    amt = amt || 1;
    if (amt == 1) {
      this.shatter(1);
      return;
    }
    let maxYearsShattered = amt;

    const game = this.game;
    const cal = game.calendar;
    const startYear = cal.year;
    const endYear = cal.year + amt;

    const routeSpeed = game.getEffect("routeSpeed") || 1;
    const shatterTCGain =
      game.getEffect("shatterTCGain") * (1 + game.getEffect("rrRatio"));
    const triggersOrderOfTheVoid = game.getEffect("voidResonance") > 0;

    const daysPerYear = cal.daysPerSeason * cal.seasonsPerYear;
    let remainingDaysInFirstYear =
      cal.daysPerSeason * (cal.seasonsPerYear - cal.season) - cal.day;
    const remainingDaysInFirstYearSaved = remainingDaysInFirstYear;
    cal.day = 0;
    cal.season = 0;
    const aiLevel = (
      this.game.bld.get("aiCore").effects as Record<string, number>
    )["aiLevel"];
    let aiApocalypseLevel = 0;
    if (
      aiLevel > 14 &&
      this.game.science.getPolicy("transkittenism").researched != true &&
      amt != 1
    ) {
      //if amt == 1 we just use usual onNewYear calendar function
      aiApocalypseLevel = aiLevel - 14;
    }
    const aiDestructionMod = -Math.min(1, aiApocalypseLevel * 0.01);
    // Space ETA
    const remainingDays = remainingDaysInFirstYear + (amt - 1) * daysPerYear;
    for (const j in game.space.planets) {
      const planet = game.space.planets[j];
      if (planet.unlocked && !planet.reached) {
        planet.routeDays = Math.max(
          0,
          planet.routeDays - remainingDays * routeSpeed,
        );
      }
    }
    const remainingCyclesYears = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    if (maxYearsShattered % 50 == 0) {
      for (const j in remainingCyclesYears) {
        remainingCyclesYears[j] = maxYearsShattered / 10;
      }
    } else {
      const wholeCycleYears = maxYearsShattered - (maxYearsShattered % 50);
      for (const j in remainingCyclesYears) {
        remainingCyclesYears[j] = wholeCycleYears / 10;
      }
      maxYearsShattered -= wholeCycleYears;
      remainingCyclesYears[cal.cycle] += Math.min(
        cal.yearsPerCycle - cal.cycleYear,
        maxYearsShattered,
      );
      maxYearsShattered -= Math.min(
        cal.yearsPerCycle - cal.cycleYear,
        maxYearsShattered,
      );
      for (let j = 1; j < cal.cyclesPerEra; j++) {
        remainingCyclesYears[(cal.cycle + j) % 10] += Math.min(
          cal.yearsPerCycle,
          maxYearsShattered,
        );
        maxYearsShattered += -Math.min(cal.yearsPerCycle, maxYearsShattered);
      }
    }
    maxYearsShattered = amt;
    const startingCycleNum = cal.cycle;
    for (let cycleNum = 0; cycleNum < cal.cyclesPerEra; cycleNum++) {
      const yearsInCurrentCycle =
        remainingCyclesYears[(cycleNum + startingCycleNum) % 10];
      if (!yearsInCurrentCycle) {
        continue;
      }
      const daysInCurrentCycle =
        (yearsInCurrentCycle - 1) * daysPerYear + remainingDaysInFirstYear;
      const ticksInCurrentCycle = daysInCurrentCycle * cal.ticksPerDay;

      // ShatterTC gain
      if (shatterTCGain > 0) {
        if (yearsInCurrentCycle == 1) {
          //no need to do AI Apocalypse twice
          aiApocalypseLevel = 0;
        }
        // XXX Partially duplicates resources#fastforward and #enforceLimits, some nice factorization is probably possible
        const limits: Record<string, number> = {};
        const delta: Record<string, number> = {};
        let resLimit = 0;
        for (let j = 0; j < game.resPool.resources.length; j++) {
          const res = game.resPool.resources[j];
          resLimit = Math.max(
            res.value,
            res.maxValue || Number.POSITIVE_INFINITY,
          );
          const deltaRes = game.resPool.addRes(
            res,
            game.getResourcePerTick(res.name, true) *
              ticksInCurrentCycle *
              shatterTCGain,
            false,
            true,
          );
          if (aiApocalypseLevel && res.aiCanDestroy) {
            delta[res.name] = deltaRes;
          }
          limits[res.name] = resLimit;
        }
        if (this.game.workshop.get("chronoEngineers").researched) {
          this.game.workshop.craftByEngineers(
            ticksInCurrentCycle * shatterTCGain,
          );
        }
        for (let j = 0; j < game.resPool.resources.length; j++) {
          const res = game.resPool.resources[j];
          /*
                    if resource can be destroyed by ai:
                        1) and isn't overcapped, and production would cause it to be capped for each year, decrease the cap
                        2) and doesn't have a cap, it will just decrease the number of resources by decreasing it using power function on starting value and sum of geometric progression for produced value
                        3) and (last possible option is that it) we can also limit the cap
                        NOTE: aiDestructionMod is A NEGATIVE VALUE!!!
                    */
          if (aiApocalypseLevel && res.aiCanDestroy) {
            //console.log(res.name);
            const oldVal = res.value - delta[res.name];
            delta[res.name] /= yearsInCurrentCycle || 1;
            if (
              resLimit == res.maxValue &&
              oldVal +
                delta[res.name] -
                (oldVal + delta[res.name]) * aiDestructionMod >=
                resLimit
            ) {
              resLimit = Math.min(resLimit, res.value) * (1 + aiDestructionMod);
            } else if (!res.maxValue) {
              delta[res.name] = Math.max(delta[res.name], 0);
              //using sum of geometrical progression:
              const decreaseOfDelta =
                (-delta[res.name] *
                  (1 -
                    Math.abs(
                      Math.pow(aiDestructionMod, yearsInCurrentCycle),
                    ))) /
                (Math.abs(1 - aiDestructionMod) || 1);
              game.resPool.addResEvent(
                res.name,
                decreaseOfDelta -
                  oldVal *
                    (1 - Math.pow(1 + aiDestructionMod, yearsInCurrentCycle)),
              ); //this is no longer broken
            } else /*if (resLimit == res.value)*/ {
              resLimit =
                Math.min(resLimit, res.value) *
                Math.pow(1 + aiDestructionMod, yearsInCurrentCycle);
            }
          }
          res.value = Math.min(res.value, limits[res.name]);
        }
        game.bld.cacheCathPollutionPerTick();
        game.bld.cathPollutionFastForward(ticksInCurrentCycle * shatterTCGain);
      }

      if (triggersOrderOfTheVoid) {
        game.religion.triggerOrderOfTheVoid(ticksInCurrentCycle);
      }

      // Calendar
      cal.year += Math.min(5, maxYearsShattered);
      cal.onNewYears(
        endYear == cal.year,
        Math.min(5, maxYearsShattered),
        false,
      );
      maxYearsShattered -= Math.min(5, maxYearsShattered);
      remainingDaysInFirstYear = cal.daysPerSeason * cal.seasonsPerYear;
    }
    if (maxYearsShattered < 0) {
      console.error("max years shattered negative " + maxYearsShattered);
    }
    cal.year += maxYearsShattered;
    cal.onNewYears(endYear == cal.year, maxYearsShattered, false);
    cal.calculateMilleniumProduction(
      cal.getMilleniaChanged(startYear, cal.year),
    );
    if (amt == 1) {
      game.msg($I("time.tc.shatterOne"), "", "tcShatter");
    } else {
      game.msg($I("time.tc.shatter", [amt]), "", "tcShatter");
    }

    if (aiApocalypseLevel) {
      this.game.msg(
        $I("ai.apocalypse.msg", [aiApocalypseLevel]),
        "alert",
        "ai",
      );
    }
    this.flux += amt - 1 + remainingDaysInFirstYearSaved / daysPerYear;

    game.challenges.getChallenge("1000Years").unlocked = true;
    if (game.challenges.isActive("1000Years") && cal.year >= 1000) {
      game.challenges.researchChallenge("1000Years");
    }
    // Apply seasonEffect for the newSeason
    this.game.upgrade({
      buildings: ["pasture"],
    });
    this.updateQueue();
  }

  compareShatterTime(
    shatters: number,
    times: number,
    ignoreOldFunction?: boolean,
    ignoreShatterInCycles?: boolean,
    ignoreGroupCycles?: boolean,
  ): void {
    let oldShatterD1 = new Date();
    let oldShatterD2 = new Date();
    let newShatterD1 = new Date();
    let newShatterD2 = new Date();
    let new1ShatterD1 = new Date();
    let new1ShatterD2 = new Date();
    if (!ignoreOldFunction) {
      oldShatterD1 = new Date();
      for (let i = 0; i < times; i++) {
        this.shatter(shatters);
      }
      oldShatterD2 = new Date();
      //Average time in milliseconds to resolve 1 batch of *shatters* shatters, averaged across *times* trials
      console.log(
        "Old shatter average = " +
          (oldShatterD2.getTime() - oldShatterD1.getTime()) / times +
          " ms",
      );
    }
    if (!ignoreGroupCycles) {
      newShatterD1 = new Date();
      for (let i = 0; i < times; i++) {
        this.shatterInGroupCycles(shatters);
      }
      newShatterD2 = new Date();
      console.log(
        "Group shatter average = " +
          (newShatterD2.getTime() - newShatterD1.getTime()) / times +
          " ms",
      );
    }
    if (!ignoreShatterInCycles) {
      //shatterInCycles is currently deprecated
      new1ShatterD1 = new Date();
      for (let i = 0; i < times; i++) {
        this.shatterInCycles(shatters);
      }
      new1ShatterD2 = new Date();
      console.log(
        "Cycle shatter average = " +
          (new1ShatterD2.getTime() - new1ShatterD1.getTime()) / times +
          " ms",
      );
    }

    if (!ignoreOldFunction && !ignoreGroupCycles) {
      console.log(
        "newEfficensy = " +
          (oldShatterD2.getTime() - oldShatterD1.getTime()) /
            (newShatterD2.getTime() - newShatterD1.getTime()),
      );
    }

    if (!ignoreOldFunction && !ignoreShatterInCycles) {
      //shatterInCycles is currently deprecated
      console.log(
        "new1Efficensy = " +
          (oldShatterD2.getTime() - oldShatterD1.getTime()) /
            (new1ShatterD2.getTime() - new1ShatterD1.getTime()),
      );
    }
  }

  unlockAll(): void {
    for (const i in this.chronoforgeUpgrades) {
      this.chronoforgeUpgrades[i].unlocked = true;
    }
    this.game.msg("All time upgrades are unlocked");
  }

  undo(data: { action: string; metaId: string; val: number }): void {
    if (data.action === "buildCFU") {
      const bld = this.getCFU(data.metaId as ChronoforgeUpgradeName);
      const props = {
        id: bld.name,
        name: bld.label,
        description: bld.description,
        building: bld.name,
        controller: new ChronoforgeBtnController(this.game),
      };
      const model = props.controller.fetchModel(props);
      model.refundPercentage = 1.0; //full refund for undo
      props.controller.sellInternal(
        model,
        (model.metadata.val as number) - data.val,
        false /*requireSellLink*/,
      );
    } else if (data.action === "buildVSU") {
      const bld = this.getVSU(data.metaId as VoidSpaceUpgradeName);
      const props = {
        id: bld.name,
        name: bld.label,
        description: bld.description,
        building: bld.name,
        controller: new VoidSpaceBtnController(this.game),
      };
      const model = props.controller.fetchModel(props);
      model.refundPercentage = 1.0; //full refund for undo
      props.controller.sellInternal(
        model,
        (model.metadata.val as number) - data.val,
        false /*requireSellLink*/,
      );
    } else if (data.action === "fixCryochamber") {
      //Update the building metadata:
      const controller = new FixCryochamberBtnController(this.game);
      const amtFixed = controller.undoFixCryochambers(data.val);

      //Update resource amounts (full refund):
      const prices = controller.getPrices({} as BuildingBtnModel /*model*/); //Due to how it's implemented, we can get away with using an empty object as our model
      const resPool = this.game.resPool;
      prices.forEach((priceLine: ResourcePrice) => {
        //priceLine has the form {name: string, val: number}
        const refundVal = resPool.addResEvent(
          priceLine.name,
          priceLine.val * amtFixed,
        );
        this.game.msg(
          $I("workshop.undo.regain", [
            this.game.getDisplayValueExt(refundVal),
            resPool.get(priceLine.name).title,
          ]),
          null,
          "undo",
          true /*noBullet*/,
        );
      });
    }
  }
}

registerClass("classes.managers.TimeManager", TimeManager);
