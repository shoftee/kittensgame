import { TabManager } from "./TabManager";
import { Kitten } from "../village/Kitten";
import { KittenSim } from "../village/KittenSim";
import { Loadout, LoadoutController } from "../village/Loadout";
import { VillageMap } from "../village/VillageMap";
import { clone } from "../clone";
import PolicyData from "../data/policy-data";
import VillageData from "../data/village-data";

const transcendenceUpgradeSensitiveJobs: Record<string, JobName[]> = {
  holyGenocide: ["ambassador"],
};

export class VillageManager extends TabManager {
  kittens: number;
  maxKittens: number;
  kittensPerTickBase: number;
  catnipPerKitten: number;
  happiness: number;
  jobs: Job[];
  resourceModifiers: Record<string, number>;
  deathTimeout: number;
  leader: Kitten | null;
  game: GamePage;
  sim: KittenSim;
  map: VillageMap;
  jobNames: string[];
  senators: Kitten[];
  traits: GamePopTrait[];
  loadoutController: LoadoutController;
  declare resourceProduction?: Record<string, number>;

  constructor(game: GamePage) {
    super();

    this.kittens = 0;

    this.maxKittens = 0;

    this.kittensPerTickBase = 0.01;

    this.catnipPerKitten =
      -0.85; /* amount of catnip per tick that kitten consumes */

    this.happiness = 1; //percents of happiness modifier

    //jobs assigned to kittens
    this.jobs = VillageData.createJobs();

    //resource modifiers per tick
    this.resourceModifiers = {
      catnip: 0,
    };

    this.deathTimeout = 0;

    this.leader = null; //a reference to a leader kitten for fast access, must be restored on load,

    this.game = game;
    this.sim = new KittenSim(game);
    this.map = new VillageMap(game);

    this.jobNames = [];
    for (let i = 0; i < this.jobs.length; ++i) {
      this.jobNames.push(this.jobs[i].name);
    }
    this.senators = [];
    this.traits = [];
    //this.loadouts = [];
    this.loadoutController = new LoadoutController(game);

    subscribe(
      "religion/transcendenceUpgradeChanged",
      this.onTranscendenceUpgradeChanged.bind(this),
    );
  }

  onTranscendenceUpgradeChanged(name: string) {
    const jobs = transcendenceUpgradeSensitiveJobs[name];
    if (!jobs) {
      return;
    }
    this.game.updateCaches();
    for (const jobName of jobs) {
      const job = this.getJob(jobName);
      job.calculateEffects?.(job, this.game);
    }
    this.game.updateCaches();
  }

  getRankExp(rank: number) {
    return 500 * Math.pow(1.75, rank);
  }

  canHaveLeaderOrPromote() {
    return (
      this.game.workshop.get("register").researched &&
      !this.game.challenges.isActive("anarchy")
    );
  }

  //---------------------------------------------------------
  //please dont pass params by reference or I will murder you
  //---------------------------------------------------------
  getEffectLeader(trait: string, defaultObject?: number): number;
  getEffectLeader<T>(trait: string, defaultObject: T): T;
  getEffectLeader(trait: string, defaultObject?: unknown) {
    let leaderRatio = 1;
    if (this.game.science.getPolicy("monarchy").researched) {
      leaderRatio = 1.95;
    }
    if (this.leader) {
      const leaderTrait = this.leader.trait.name;
      if (leaderTrait == trait) {
        const burnedParagonRatio =
          1 + this.game.prestige.getBurnedParagonRatio();
        // Modify the defautlObject depends on trait
        switch (trait) {
          case "engineer": // Crafting bonus
            defaultObject = 0.05 * burnedParagonRatio * leaderRatio;
            break;
          case "metallurgist": // Crafting bonus for non x-ium metallic stuff (plate, steel, gear, alloy)
            defaultObject = 0.1 * burnedParagonRatio * leaderRatio;
            break;
          case "chemist": // Crafting bonus for "chemical" stuff (concrete, eludium, kerosene, thorium)
            defaultObject = 0.075 * burnedParagonRatio * leaderRatio;
            break;
          case "merchant": // Trading bonus
            defaultObject = 0.03 * burnedParagonRatio * leaderRatio;
            break;
          case "manager": // Hunting bonus
            defaultObject = 0.5 * burnedParagonRatio * leaderRatio;
            break;
          case "scientist": // Science prices bonus
            for (
              let i = 0;
              i < (defaultObject as ResourcePrice[]).length;
              i++
            ) {
              if ((defaultObject as ResourcePrice[])[i].name == "science") {
                const amtDiscounted =
                  (defaultObject as ResourcePrice[])[i].val *
                  this.game.getLimitedDR(
                    0.05 * burnedParagonRatio * leaderRatio,
                    1.0,
                  ); //5% before BP
                if (isFinite(amtDiscounted)) {
                  (defaultObject as ResourcePrice[])[i].val -= amtDiscounted;
                }
              }
            }
            break;
          case "wise": // Religion bonus
            for (
              let i = 0;
              i < (defaultObject as ResourcePrice[]).length;
              i++
            ) {
              if (
                (defaultObject as ResourcePrice[])[i].name == "faith" ||
                (defaultObject as ResourcePrice[])[i].name == "gold"
              ) {
                const amtDiscounted =
                  (defaultObject as ResourcePrice[])[i].val *
                  this.game.getLimitedDR(
                    (0.09 + 0.01 * burnedParagonRatio) * leaderRatio,
                    1.0,
                  ); //10% before BP
                if (isFinite(amtDiscounted)) {
                  (defaultObject as ResourcePrice[])[i].val -= amtDiscounted;
                }
              }
            }
            break;
        }
      }
    }
    return defaultObject;
  }

  updateEffectCached() {
    this.map.updateEffectCached();
  }

  getJob(jobName: JobName): Job;
  getJob(jobName: string): Job | undefined;
  getJob(jobName: string) {
    /*for (var i = this.jobs.length - 1; i >= 0; i--) {
			if (this.jobs[i].name == jobName){
				return this.jobs[i];
			}
		}
		throw "Failed to get job for job name '" + jobName + "'";*/
    return this.getMeta(jobName, this.jobs);
  }

  getBiome(id: BiomeName): Biome;
  getBiome(id: string): Biome | undefined;
  getBiome(id: string) {
    return this.getMeta(id, this.map.biomes);
  }

  //max explored level of a biome, 0 if never explored
  getBiomeLevel(id: BiomeName) {
    const biome = this.getBiome(id);
    return biome ? biome.val || 0 : 0;
  }

  getJobLimit(jobName: string) {
    if (jobName == "engineer") {
      return this.game.bld.get("factory").val;
    } else if (jobName == "ambassador") {
      //Check the unlock condition for this job in the first place:
      if (!this.game.prestige.getPerk("ambassadors").researched) {
        return 0;
      }
      //Limit is 1 per unlocked race, so compute that number:
      let unlockedRaces = 0;
      this.game.diplomacy.races.forEach(function (race) {
        if (race.name == "leviathans") {
          //Leviathans come & go as they please.  To handle this, we count them as unlocked iff we've fed them.
          unlockedRaces += (race.energy as number) > 0 ? 1 : 0;
        } else {
          unlockedRaces += Number(race.unlocked);
        }
      });
      //Effect of Treaties (Metaphysics upgrade) increases job limit based on embassies:
      const embassyDivisor = this.game.getEffect("embassiesPerAmbassadorSlot"); //Every N embassies adds +1 slot
      let fromEmbassies = 0;
      if (embassyDivisor > 0) {
        fromEmbassies = Math.floor(
          this.game.diplomacy.getSumEmbassyLevels() / embassyDivisor,
        );
      }
      return unlockedRaces + fromEmbassies;
    } else if (
      jobName == "priest" &&
      this.game.challenges.isActive("atheism")
    ) {
      return 0;
    } else {
      return 100000;
    }
  }

  assignJob(job: Job | { name: string }, amt: number, optimize?: boolean) {
    if (optimize === undefined) {
      optimize = true;
    }
    const jobRef = this.getJob(job.name) as Job; //probably will fix missing ref on loading
    amt = Math.min(
      amt,
      this.getFreeKittens(),
      this.getJobLimit(job.name) - jobRef.value,
    );

    if (amt > 0) {
      this.sim.assignJob(job.name, amt, optimize);
      jobRef.value += amt;
      if (job.name == "engineer") {
        this.game.workshopTab.updateTab();
      }
      if (job.name == "hunter") {
        this.sim.hadKittenHunters = true;
      }
      this.game.villageTab.updateTab();
    }
  }

  unassignJob(kitten: Kitten) {
    const game = this.game,
      job = kitten.job;

    if (!job) {
      return;
    }
    (game.village.getJob(job) as Job).value--;
    game.village.sim.unassignCraftJobIfEngineer(job, kitten);

    kitten.job = null;

    this.game.villageTab.updateTab();
  }

  calculateSimMaxKittens() {
    const maxKittensRatio = this.game.getEffect("maxKittensRatio");
    if (!maxKittensRatio) {
      return this.maxKittens;
    }
    const withRatioMaxKittens = Math.round(
      this.maxKittens * (1 + this.game.getLimitedDR(maxKittensRatio, 1)),
    );
    return withRatioMaxKittens;
    /*var hgImmuneMaxKittens = 2;//Math.max(2, this.game.time.getVSU("usedCryochambers").val);
		var withRatioMaxKittens = Math.round(this.maxKittens * (1 + this.game.getLimitedDR(maxKittensRatio, 1)));
		this.maxKittensRatioApplied = (hgImmuneMaxKittens <= withRatioMaxKittens);
		return (this.maxKittensRatioApplied)? withRatioMaxKittens : Math.min(this.maxKittens, hgImmuneMaxKittens);*/
  }

  calculateKittensPerTick() {
    //calculate kittens
    let kittensPerTick =
      this.kittensPerTickBase * (1 + this.game.getEffect("kittenGrowthRatio"));

    //Allow festivals to double birth rate.
    if (this.game.calendar.festivalDays > 0) {
      kittensPerTick =
        kittensPerTick * (2 + this.game.getEffect("festivalArrivalRatio"));
    }
    //pollution and postApocalypse challenge decreases arrival speed
    const pollutionArrivalSlowdown =
      this.game.bld.pollutionEffects["pollutionArrivalSlowdown"] +
      this.game.getEffect("arrivalSlowdown");
    if (pollutionArrivalSlowdown > 1) {
      kittensPerTick /= pollutionArrivalSlowdown;
    }
    return kittensPerTick;
  }

  update() {
    //calculate kittens
    const kittensPerTick = this.calculateKittensPerTick();

    this.sim.maxKittens = this.calculateSimMaxKittens();
    //this.sim.maxKittens = Math.round(this.maxKittens * (1 + this.game.getLimitedDR(maxKittensRatio, 1)));
    //todo: consider discarding extra population, but DO account for disabled buildings like space stations
    //likely the best way to do it is once, upon HG upgrade

    const catnipPerTick = this.game.getResourcePerTick("catnip", true);
    const catnipVal = this.game.resPool.get("catnip").value;
    const resDiff = catnipVal + catnipPerTick;

    if (this.sim.getKittens() > 0) {
      if (
        resDiff < 0 ||
        (this.game.challenges.isActive("winterIsComing") &&
          this.sim.getKittens() > this.sim.maxKittens &&
          this.game.calendar.weather == "cold")
      ) {
        let starvedKittens = Math.abs(Math.round(resDiff));
        if (starvedKittens > 1) {
          starvedKittens = 1;
        }

        if (starvedKittens > 0 && this.deathTimeout <= 0) {
          starvedKittens = this.sim.killKittens(starvedKittens);

          if (resDiff < 0) {
            this.game.msg(
              starvedKittens +
                (starvedKittens === 1
                  ? " " + $I("village.msg.kitten") + " "
                  : " " + $I("village.msg.kittens") + " ") +
                $I("village.msg.starved"),
            );
          } else {
            this.game.msg(
              starvedKittens +
                (starvedKittens === 1
                  ? " " + $I("village.msg.kitten") + " "
                  : " " + $I("village.msg.kittens") + " ") +
                $I("village.msg.froze"),
            );
          }
          this.game.deadKittens += starvedKittens;
          this.deathTimeout = this.game.ticksPerSecond * 5; //5 seconds
        } else {
          this.deathTimeout--;
        }
        //Don't grow if kittens are starving
        this.sim.update(0);
      } else {
        this.sim.update(kittensPerTick);
      }
    } else {
      this.sim.update(kittensPerTick);
    }

    //check job limits
    for (let i = 0; i < this.jobs.length; i++) {
      const job = this.jobs[i];
      const jobName = job.name;
      const limit = this.getJobLimit(jobName);
      if (job.value > limit) {
        this.sim.removeJob(jobName, job.value - limit);
      }
    }

    if (this.getFreeKittens() < 0) {
      this.clearJobs(true); //sorry, just a stupid solution for this problem
    }

    //Check Anarchy:
    if (this.game.challenges.isActive("anarchy") && this.leader) {
      console.warn(
        "Kitten was unasigned from being a leader in anarchy! " +
          this.leader.name +
          " " +
          this.leader.surname,
      );
      this.removeLeader();
    }

    //calculate production and happiness modifiers
    this.updateHappines();
    this.actionAmbassadors(1);

    this.map.update();

    //Fix rare edge cases with unusual (but valid!) methods of unlocking this tab not working
    if (!this.game.villageTab.visible) {
      this.game.villageTab.visible = this.game.villageTab.evaluateLocks();
    }
  }

  //Attempt to consume resources with ambassadors.  Call this once per tick, every tick.
  //Scale ambassador effects based on the amount of resource SUCCESSFULY consumed.
  //@param times	number	If set equal to zero, no resources will be consumed & ambassador effects will be set to full strength.
  actionAmbassadors(times: number) {
    const villageEffectsMap = this.getResProduction();
    const cultureConsPerTick =
      villageEffectsMap["cultureConsumptionAmbassadors"] || 0;
    const spiceConsPerTick =
      villageEffectsMap["spiceConsumptionAmbassadors"] || 0;
    let effectScaling = 1; //Scales ALL effects of ambassadors based on whether or not we can afford them

    //Consume culture & spice
    if (cultureConsPerTick > 0 || (spiceConsPerTick > 0 && times > 0)) {
      effectScaling = this.game.resPool.getAmtDependsOnStock(
        [
          { res: "culture", amt: cultureConsPerTick },
          { res: "spice", amt: spiceConsPerTick },
        ],
        times,
      );
    }
    this.getJob("ambassador").lackResConvert = effectScaling < 1;

    const ambassadorEffects: Record<string, number> = {};
    for (const effectName in this.getJob("ambassador").modifiers) {
      let effectAmt = effectScaling * (villageEffectsMap[effectName] || 0);
      if (
        effectName.length > 6 &&
        effectName.substring(effectName.length - 6) == "Chance"
      ) {
        //Probability-related effects are subject to diminishing returns, for balance reasons
        effectAmt = this.game.getLimitedDR(effectAmt, 0.25);
      }
      if (effectName == "embassyEffectCap" && effectAmt > 1) {
        //Past a certain point, it gets harder to increase the cap...
        effectAmt = Math.sqrt(effectAmt);
      }
      ambassadorEffects[effectName] = effectAmt;
    }
    this.game.diplomacy.setAmbassadorEffects(ambassadorEffects);
  }

  fastforward(daysOffset: number) {
    const times = daysOffset * this.game.calendar.ticksPerDay;
    this.actionAmbassadors(times);
    //calculate kittens
    const kittensPerTick = this.calculateKittensPerTick();
    this.sim.maxKittens = this.calculateSimMaxKittens();
    this.sim.update(kittensPerTick, times);
  }

  getDiligentKittens() {
    if (this.game.challenges.isActive("anarchy")) {
      return Math.round(
        this.getKittens() * (1 - this.game.getEffect("kittenLaziness")),
      ); //LDR specified in challenges.js
    } else {
      return this.getKittens();
    }
  }

  getFreeKittens() {
    let workingKittens = 0;
    for (let i = this.jobs.length - 1; i >= 0; i--) {
      workingKittens += this.jobs[i].value;
    }

    return this.getDiligentKittens() - workingKittens;
  }

  hasFreeKittens(amt?: number) {
    amt = amt || 1;

    const freeKittens = this.getFreeKittens();
    return freeKittens - amt >= 0;
  }

  getWorkerKittens(jobName: string) {
    for (let i = this.jobs.length - 1; i >= 0; i--) {
      if (this.jobs[i].name == jobName) {
        return this.jobs[i].value;
      }
    }
    return 0;
  }

  getFreeEngineers() {
    let engineerNoFree = 0;
    for (let i = this.game.workshop.crafts.length - 1; i >= 0; i--) {
      engineerNoFree += this.game.workshop.crafts[i].value as number;
    }

    return this.getWorkerKittens("engineer") - engineerNoFree;
  }

  clearJobs(hard: boolean) {
    for (let i = this.jobs.length - 1; i >= 0; i--) {
      const job = this.jobs[i];
      if (hard || job.name != "engineer") {
        job.value = 0;
      }
    }
    this.sim.clearJobs(hard);
    if (hard) {
      this.game.workshop.clearEngineers();
    }
  }

  getKittens() {
    return this.sim.getKittens();
  }

  /**
   * Get a list of resource modifiers per tick
   *
   * This method returns positive villager production that can be multiplied by building bonuses
   */

  getResProduction() {
    if (!this.resourceProduction) {
      this.updateResourceProduction(); //lazy synch
    }
    const res = clone(this.resourceProduction as Record<string, number>);

    //special hack for iron will mode
    const zebras = this.game.resPool.get("zebras");
    if (zebras.value > 0) {
      res["manpower"] = res["manpower"] ? res["manpower"] : 0;
      res["manpower"] += 0.15; //zebras are a bit stronger than kittens
    }
    if (zebras.value > 1) {
      const zebraPreparations = Math.floor(
        this.game.getEffect("zebraPreparations"),
      );
      res["manpower"] += this.game.getLimitedDR(
        (zebras.value - 1) * 0.05,
        2 + zebraPreparations * 0.05,
      );
    }

    return res;
  }

  /**
   * Get cumulative resource production per village population
   */

  updateResourceProduction() {
    const res: Record<string, number> = {};

    const theocracy = this.game.science.getPolicy("theocracy");
    const happiness =
      this.happiness +
      (this.happiness - 1) *
        this.game.getEffect("happinessKittenProductionRatio");

    //Calculate effects once per village update loop
    const effects: Record<string, number> = {};
    effects["boostFromLeader"] = this.game.getEffect("boostFromLeader");
    effects["masterSkillMultiplier"] = this.game.getEffect(
      "masterSkillMultiplier",
    );
    effects["skillMultiplier"] = this.game.getEffect("skillMultiplier");

    const boostPerRankByJob: Record<string, number> = {}; //<job>BoostPerRank, filled in on demand
    const automationBonusByCraft: Record<string, number> = {}; //<craft>AutomationBonus, filled in on demand

    for (const i in this.sim.kittens) {
      const kitten = this.sim.kittens[i];

      if (
        kitten.isLeader &&
        theocracy.researched &&
        kitten.job != theocracy.requiredLeaderJob
      ) {
        kitten.isLeader = false;
        this.game.village.leader = null;
        const jobTitle = this.game.village.getJob(
          theocracy.requiredLeaderJob as JobName,
        ).title;
        this.game.msg(
          $I("msg.policy.wrongLeaderJobDemoted", [
            PolicyData.getLabel(theocracy.name),
            jobTitle,
          ]),
          "important",
        );
      }
      if (kitten.job) {
        const job = this.getJob(kitten.job);
        if (job) {
          // Is there a shorter path to this function? I could go from gamePage but I'm trying to keep the style consistent.
          //TODO: move to the village manager
          const mod = this.game.village.getValueModifierPerSkill(
            kitten.skills[kitten.job] || 0,
            effects["masterSkillMultiplier"],
            effects["skillMultiplier"],
          );

          if (boostPerRankByJob[kitten.job] === undefined) {
            boostPerRankByJob[kitten.job] = this.game.getEffect(
              kitten.job + "BoostPerRank",
            );
          }
          const rankMultiplier =
            1 + boostPerRankByJob[kitten.job] * kitten.rank;

          for (const jobResMod in job.modifiers) {
            let diff =
              job.modifiers[jobResMod] + job.modifiers[jobResMod] * mod;
            diff *= rankMultiplier;

            if (diff > 0) {
              if (kitten.isLeader) {
                diff *= this.getLeaderBonus(kitten.rank);
              }
              if (!kitten.isLeader && this.game.village.leader) {
                diff *=
                  1 +
                  (this.getLeaderBonus(this.game.village.leader.rank) - 1) *
                    effects["boostFromLeader"];
              }
              diff *= happiness; //alter positive resource production from jobs
            }

            if (!res[jobResMod]) {
              res[jobResMod] = diff;
            } else {
              res[jobResMod] += diff;
            }
          }

          if (
            job.name == "engineer" &&
            typeof kitten.engineerSpeciality != "undefined" &&
            kitten.engineerSpeciality != null
          ) {
            const jobResMod = "ES" + kitten.engineerSpeciality;

            if (
              automationBonusByCraft[kitten.engineerSpeciality] === undefined
            ) {
              automationBonusByCraft[kitten.engineerSpeciality] =
                this.game.getEffect(
                  kitten.engineerSpeciality + "AutomationBonus",
                ) || 0;
            }
            let diff = 1 + automationBonusByCraft[kitten.engineerSpeciality];

            const rankDiff =
              this.game.workshop.getCraft(kitten.engineerSpeciality).tier -
              kitten.rank;
            if (rankDiff > 0) {
              diff -= diff * rankDiff * 0.15;
            }

            diff += diff * mod;

            if (diff > 0) {
              if (kitten.isLeader) {
                diff *= this.getLeaderBonus(kitten.rank);
              }
              if (!kitten.isLeader && this.game.village.leader) {
                diff *=
                  1 +
                  (this.getLeaderBonus(this.game.village.leader.rank) - 1) *
                    effects["boostFromLeader"];
              }
              diff *= happiness;
            }

            if (!res[jobResMod]) {
              res[jobResMod] = diff;
            } else {
              res[jobResMod] += diff;
            }
          }
        }
      }
    }
    this.resourceProduction = res;
  }

  /**
   * Update traits list for census filter
   */

  updateTraits() {
    const traits: GamePopTrait[] = [];
    //TODO might be better to save traits count to get rid of this loop
    for (let i = 0; i < this.sim.kittens.length; i++) {
      const trait = this.game.village.sim.kittens[i].trait;
      if (traits.indexOf(trait) < 0) {
        traits.unshift(trait);
      }
    }
    this.traits = traits;
  }

  /**
   * Sets the specified kitten to be the leader, removing the previous leader if there was one.
   * If we are in the Anarchy challenge, removes the leader.
   * If the Order of the Stars policy is active, ensures new leader is a priest.
   * @param kitten Optional.  If it's a kitten object, that kitten becomes the leader.  Otherwise, the leader is removed.
   */

  makeLeader(kitten: Kitten | null) {
    const game = this.game;
    if (game.challenges.isActive("anarchy") || !kitten) {
      //Anarchy, or no leader is specified
      if (this.leader) {
        //Remove the previous leader
        this.leader.isLeader = false;
      }
      this.leader = null;
      return;
    }
    //Else, kitten will be our leader.

    const theocracy = game.science.getPolicy("theocracy");
    if (theocracy.researched && kitten.job != theocracy.requiredLeaderJob) {
      //can't assign non-priest leaders if orderOfTheStars is researched
      const jobTitle = this.getJob(
        theocracy.requiredLeaderJob as JobName,
      ).title;
      this.game.msg(
        $I("msg.policy.kittenNotMadeLeader", [
          PolicyData.getLabel(theocracy.name),
          jobTitle,
        ]),
        "important",
      );
      return;
    }

    if (this.leader) {
      //Remove the previous leader
      this.leader.isLeader = false;
    }
    kitten.isLeader = true;
    this.leader = kitten;
  }

  /**
   * Sets there to be no leader if there is currently a leader.
   */

  removeLeader() {
    this.makeLeader(null);
  }

  //leader production bonus in the assigned job
  getLeaderBonus(rank: number) {
    let bonus = rank == 0 ? 1.0 : (rank + 1) / 1.4;
    if (this.game.science.getPolicy("authocracy").researched) {
      bonus *= 2;
    }
    return bonus;
  }

  getCombatLevel(combatExp: number) {
    return Math.max(1, Math.floor(Math.pow(combatExp, 0.25)));
  }

  getCombatExpProgress(combatExp: number) {
    const lvl = this.getCombatLevel(combatExp);
    const currentThreshold = lvl <= 1 ? 0 : Math.pow(lvl, 4);
    const nextThreshold = Math.pow(lvl + 1, 4);
    const current = combatExp - currentThreshold;
    const total = nextThreshold - currentThreshold;
    return {
      current: current,
      total: total,
      pct: Math.floor((100 * current) / total),
    };
  }

  /**
   * Same but with negative values
   */

  getResConsumption() {
    const kittens = this.getKittens();
    const philosophyLuxuryModifier =
      (1 + this.game.getEffect("luxuryDemandRatio")) *
      (1 +
        (this.game.calendar.festivalDays
          ? this.game.getEffect("festivalLuxuryConsumptionRatio")
          : 0));
    const res = {
      catnip: this.catnipPerKitten * kittens,
      furs: -0.01 * kittens * philosophyLuxuryModifier,
      ivory: -0.007 * kittens * philosophyLuxuryModifier,
      spice: -0.001 * kittens * philosophyLuxuryModifier,
    };
    return res;
  }

  resetState() {
    this.maxKittens = 0;
    this.sim.maxKittens = 0;
    this.leader = null;
    this.senators = [];
    this.sim.kittens = [];

    for (let i = 0; i < this.jobs.length; i++) {
      const job = this.jobs[i];
      job.value = 0;
      job.unlocked = job.defaultUnlocked || false;
    }
  }

  save(saveData: SaveData) {
    const kittens = [];
    for (const i in this.sim.kittens) {
      const kitten = this.sim.kittens[i].save(
        true /*this.game.opts.compressSaveFile*/,
        this.jobNames,
      );
      kittens.push(kitten);
    }

    const loadouts = [];
    for (const i in this.loadoutController.loadouts) {
      const loadout = this.loadoutController.loadouts[i].save();
      loadouts.push(loadout);
    }

    saveData.village = {
      kittens: kittens,
      maxKittens: this.maxKittens,
      jobs: this.filterMetadata(this.jobs, ["name", "unlocked", "value"]),
      biomes: this.filterMetadata(this.map.biomes, [
        "name",
        "unlocked",
        "val",
        "on",
        "cp",
      ]),
      currentBiome: this.map.currentBiome,
      lastBiome: this.map.lastBiome,
      hadKittenHunters: this.sim.hadKittenHunters,
      nextKittenProgress: this.sim.nextKittenProgress,
      map: this.map.save(),
      loadouts: loadouts,
    };
  }

  load(saveData: SaveData) {
    if (saveData.village) {
      let kittens = saveData.village.kittens;
      //quick legacy hack, remove in future
      if (!kittens.length) {
        kittens = [];
      }

      this.sim.kittens = [];
      this.game.village.traits = [];

      for (let i = kittens.length - 1; i >= 0; i--) {
        const kitten = kittens[i];

        const newKitten = new Kitten();
        newKitten.load(kitten, this.jobNames);

        if (this.game.village.traits.indexOf(newKitten.trait) < 0) {
          this.game.village.traits.unshift(newKitten.trait);
        }

        if (newKitten.isLeader) {
          this.game.village.leader = newKitten;
        }
        this.sim.kittens.unshift(newKitten);
      }

      this.maxKittens = saveData.village.maxKittens;
      this.loadMetadata(this.jobs, saveData.village.jobs, "jobs");

      if (saveData.village.biomes) {
        this.loadMetadata(this.map.biomes, saveData.village.biomes, "biomes");
        this.map.currentBiome = saveData.village.currentBiome;
        this.map.lastBiome = saveData.village.lastBiome;
        //migrate old biome.level to biome.val / biome.on
        for (const i in this.map.biomes) {
          const biome = this.map.biomes[i];
          if (biome.level !== undefined) {
            if (biome.val === undefined) {
              biome.val = biome.level;
            }
            if (biome.on === undefined) {
              biome.on = biome.level;
            }
            delete biome.level;
          }
        }
        //conditions may have changed since the save was made, so re-evaluate them
        this.map.updateLocks();
      }
      this.sim.hadKittenHunters =
        saveData.village.hadKittenHunters === undefined
          ? true
          : saveData.village.hadKittenHunters;
      this.sim.nextKittenProgress = saveData.village.nextKittenProgress || 0;
      if (saveData.village.map) {
        this.map.load(saveData.village.map);
      }

      const loadouts = saveData.village.loadouts;
      this.loadoutController.loadouts = [];

      for (const i in loadouts) {
        const loadout = loadouts[i];

        const newLoadout = new Loadout(this.game);
        newLoadout.load(loadout);
        this.loadoutController.loadouts.push(newLoadout);
      }
    }

    this.updateResourceProduction();
  }

  getUnhappiness() {
    const populationPenalty = 2;
    if (this.game.science.getPolicy("fascism").researched) {
      return 0;
    }
    return (
      (this.getKittens() - 5) *
      populationPenalty *
      (1 + this.game.getEffect("unhappinessRatio"))
    );
  }

  getEnvironmentEffect() {
    const game = this.game;

    return (
      game.getEffect("environmentHappinessBonus") +
      game.getEffect("environmentUnhappiness") +
      game.bld.pollutionEffects["pollutionHappines"]
    );
  }

  getOverpopulation() {
    return this.getKittens() - this.sim.maxKittens;
  }

  /**
   * Calculates the amount of happiness bonus that is granted by the player's current karma points.
   * @return A number, measured in percentage points.  Example: 10 means the bonus is +10% happiness
   */

  getHappinessFromKarma() {
    const game = this.game;

    //+1% to the production per karma point
    let karma = game.resPool.get("karma").value;

    //Policy whose downside reduces karma effectiveness if you're in Pact debt
    if (game.science.getPolicy("upfrontPayment").researched) {
      let debtMultiplier = game.religion.pactsManager.getDebtPenaltyRatio();
      debtMultiplier = Math.max(debtMultiplier, 0.1); //Capped at -90% reduction
      karma *= debtMultiplier;
    }

    return karma;
  }

  /** Calculates a total happiness where result is a value of [0..1] **/

  updateHappines() {
    let happiness = 100;

    const unhappiness = this.getUnhappiness();
    if (this.getKittens() > 5) {
      happiness -= unhappiness; //every kitten takes 2% of production rate if >5
    }
    const enviromentalEffect = this.getEnvironmentEffect();
    const happinessBonus = this.game.getEffect("happiness");
    const challengeHappiness = this.game.getEffect("challengeHappiness");
    happiness += happinessBonus + enviromentalEffect + challengeHappiness;

    //boost happiness/production by 10% for every uncommon/rare resource
    const resources = this.game.resPool.resources;
    let happinessPerLuxury = 10;
    //philosophy epicurianism effect
    happinessPerLuxury += this.game.getEffect("luxuryHappinessBonus");
    for (let i = resources.length - 1; i >= 0; i--) {
      if (resources[i].type != "common" && resources[i].value > 0) {
        happiness += happinessPerLuxury;
        if (
          resources[i].name == "elderBox" &&
          this.game.resPool.get("wrappingPaper").value
        ) {
          happiness -= happinessPerLuxury; // Present Boxes and Wrapping Paper do not stack.
        }
        if (resources[i].type == "uncommon") {
          happiness += this.game.getEffect("consumableLuxuryHappiness");
        }
      }
    }

    if (this.game.calendar.festivalDays) {
      happiness += 30 * (1 + this.game.getEffect("festivalRatio"));
    }

    //+1% to the production per karma point
    happiness += this.getHappinessFromKarma();

    const overpopulation = this.getOverpopulation();
    if (overpopulation > 0) {
      const overpopulationPenalty = 2;
      happiness -= overpopulation * overpopulationPenalty;
    }

    if (happiness < 25) {
      happiness = 25;
    }

    this.happiness = happiness / 100;
  }

  sendHunters() {
    this.gainHuntRes(1);
  }

  huntFifth() {
    this.huntFraction(5);
  }

  huntHalf() {
    this.huntFraction(2);
  }

  huntAll() {
    this.huntFraction(1);
  }
  /**
   * Hunts 1/divisor times as many as you can afford.
   * This incluldes spending the cost & gaining rewards.
   * i.e. If the divisor is 10, & we can afford to do 57 hunts currently, it does 5 hunts.
   * @param divisor	number
   */

  huntFraction(divisor: number) {
    const manpowerCost = 100 - this.game.getEffect("huntCatpowerDiscount");
    let squads = Math.floor(
      this.game.resPool.get("manpower").value / manpowerCost,
    );
    squads = Math.floor(squads / divisor);
    if (squads >= 1) {
      this.game.resPool.addResEvent("manpower", -squads * manpowerCost);
      this.gainHuntRes(squads);
    }
  }

  /**
   * Gain resources from hunting: furs, ivory, unicorns, etc.
   * Also checks the unlock requirement for the Pacifism Challenge, since that cares about hunts.
   * This function does NOT spend any resources; that code is handled elsewhere.
   * @param squads	number	Essentially acts like a multiplier to resources gained.
   */

  gainHuntRes(squads: number) {
    if (
      squads >= 1000 &&
      !this.game.challenges.getChallenge("pacifism").unlocked
    ) {
      this.game.challenges.getChallenge("pacifism").unlocked = true;
    }

    const unicorns = this.game.resPool.addResEvent(
      "unicorns",
      this.game.math.binominalRandomInteger(
        squads,
        this.getHuntUnicornChance(),
      ),
    );
    if (unicorns > 0) {
      const unicornMsg =
        unicorns == 1
          ? $I("village.new.one.unicorn")
          : $I("village.new.many.unicorns", [
              this.game.getDisplayValueExt(unicorns),
            ]);
      this.game.msg(unicornMsg, "important", "hunt");
    }

    if (this.game.resPool.get("zebras").value >= 10) {
      const bloodstoneRatio = 1 + this.game.getEffect("bloodstoneRatio");
      let bloodstoneSquads = squads;
      if (this.game.resPool.get("bloodstone").value == 0) {
        // the first bloodstone has a 5% chance, further ones are much rarer
        const huntsUntilBloodstone = this.game.math.geometricRandom(
          0.05 * bloodstoneRatio,
        );
        if (huntsUntilBloodstone <= bloodstoneSquads) {
          this.game.resPool.addResEvent("bloodstone", 1);
          this.game.msg($I("village.new.bloodstone"), "important", "ironWill");
        }
        bloodstoneSquads -= huntsUntilBloodstone;
        bloodstoneSquads = Math.max(0, bloodstoneSquads);
      }
      const bloodstone = this.game.resPool.addResEvent(
        "bloodstone",
        this.game.math.binominalRandomInteger(
          bloodstoneSquads,
          0.005 * bloodstoneRatio,
        ),
      );
      if (bloodstone > 0) {
        this.game.msg(
          $I("village.msg.hunt.bloodstone", [
            this.game.getDisplayValueExt(bloodstone),
          ]),
          "important",
          "ironWill",
          true,
        );
      }
    }

    const hunterRatio =
      this.game.getEffect("hunterRatio") +
      this.game.village.getEffectLeader("manager", 0);

    if (this.game.ironWill && this.game.workshop.get("goldOre").researched) {
      const goldHunts = this.game.math.binominalRandomInteger(squads, 0.25);
      const gold = this.game.resPool.addResEvent(
        "gold",
        5 * this.game.math.irwinHallRandom(goldHunts) +
          5 * hunterRatio * this.game.math.irwinHallRandom(goldHunts),
      );
      if (gold > 0) {
        this.game.msg(
          $I("village.msg.hunt.gold", [this.game.getDisplayValueExt(gold)]),
          null,
          "hunt",
          true,
        );
      }
    }

    const ivoryHunts = this.game.math.binominalRandomInteger(
      squads,
      0.45 + 0.02 * hunterRatio,
    );
    const ivory = this.game.resPool.addResEvent(
      "ivory",
      50 * this.game.math.irwinHallRandom(ivoryHunts) +
        40 * hunterRatio * this.game.math.irwinHallRandom(ivoryHunts),
    );
    if (ivory > 0) {
      this.game.msg(
        $I("village.msg.hunt.ivory", [this.game.getDisplayValueExt(ivory)]),
        null,
        "hunt",
        true,
      );
    }

    const furs = this.game.resPool.addResEvent(
      "furs",
      80 * this.game.math.irwinHallRandom(squads) +
        65 * hunterRatio * this.game.math.irwinHallRandom(squads),
    );
    if (furs > 0) {
      this.game.msg(
        $I("village.msg.hunt.furs", [this.game.getDisplayValueExt(furs)]),
        null,
        "hunt",
        true,
      );
    }

    let msg = $I("village.msg.hunt.success");
    if (squads > 1) {
      msg += " " + $I("village.msg.hunt.from", [squads]);
    }
    this.game.msg(msg, null, "hunt");
  }

  /**
   * Calculates how many squads of hunters the player can afford to send right now,
   * with their current amount of catpower.
   * @returns number
   */

  getMaxHuntAmt() {
    const huntCost = 100 - this.game.getEffect("huntCatpowerDiscount");
    return Math.floor(this.game.resPool.get("manpower").value / huntCost);
  }
  /**
   * Calculates the chance to receive a unicorn from performing one hunt.
   * @return The probability as a number from 0 to 1
   */

  getHuntUnicornChance() {
    //Alicornmancy effect: Increased chance to find unicorns, provided the player has 0 Unicorn Pastures.
    const hasAlicornmancy =
      this.game.prestige.getPerk("alicornmancy").researched;
    if (hasAlicornmancy && this.game.bld.get("unicornPasture").val == 0) {
      return 0.25;
    }
    //Else, Alicornmancy effect doesn't apply
    return 0.05;
  }

  holdFestival(amt: number) {
    const festivalWasInProgress = this.game.calendar.festivalDays > 0;

    if (this.game.prestige.getPerk("carnivals").researched) {
      this.game.calendar.festivalDays +=
        this.game.calendar.daysPerSeason *
        this.game.calendar.seasonsPerYear *
        amt;
    } else {
      this.game.calendar.festivalDays =
        this.game.calendar.daysPerSeason * this.game.calendar.seasonsPerYear;
    }

    if (festivalWasInProgress) {
      this.game.msg($I("village.festival.msg.ext"), null, "festival");
    } else {
      this.game.msg($I("village.festival.msg.start"), null, "festival");
    }
    //TODO: some fun message like Molly Chalk is making a play 'blah blah'
  }

  rand(val: number) {
    return this.game.rand(val);
  }

  /**
   * Optimize distribution of jobs dependings on experiencies
   */

  optimizeJobs() {
    const situationJobs: Record<string, number> = {};
    for (let i = this.game.village.sim.kittens.length - 1; i >= 0; i--) {
      const job = this.game.village.sim.kittens[i].job;
      if (job && job != "engineer") {
        // don't optimize engineers, headaches lie that way
        if (situationJobs[job] === undefined) {
          situationJobs[job] = 1;
        } else {
          situationJobs[job] = situationJobs[job] + 1;
        }
      }
    }

    if (Object.getOwnPropertyNames(situationJobs).length !== 0) {
      this.game.village.clearJobs(false);

      if (
        this.game.village.leader &&
        this.game.science.getPolicy("theocracy").researched
      ) {
        //hack for theocracy; so that it stop being soo annoying
        this.game.village.leader.job = "priest";
        situationJobs["priest"] = situationJobs["priest"] - 1;
        this.game.village.getJob("priest").value += 1;
        if (situationJobs["priest"] == 0) {
          delete situationJobs["priest"];
        }
      }
      // Optimisation share between each jobs by assigning 1 kitten per job until all jobs are reassigned
      while (Object.getOwnPropertyNames(situationJobs).length !== 0) {
        for (const job in situationJobs) {
          this.assignJob(this.getJob(job) as Job, 1);
          if (situationJobs[job] == 1) {
            delete situationJobs[job];
          } else {
            situationJobs[job] = situationJobs[job] - 1;
          }
        }
      }

      this.game.msg($I("village.reassign.msg"));

      this.game.villageTab.updateTab();
      this.game.village.updateResourceProduction();
      this.game.updateResources();
    }
  }

  /**
   * Attempt to promote all kittens (priority to engineers who need a higher rank).
   * Kittens who don't need a specific rank will try to get promoted by 1 rank.
   */

  promoteKittens() {
    const result = this._promoteKittensInternal();
    if (result.numPromoted == 0) {
      this.game.msg(
        $I(
          result.numNotEnoughGold
            ? "village.kittens.promotion.nogold"
            : "village.kittens.have.best.rank",
        ),
      );
    } else {
      if (result.numNotEnoughGold) {
        this.game.msg(
          $I("village.kittens.promotion.nogold"),
          "",
          "",
          true /*noBullet*/,
        );
      }
      if (result.numPromoted == 1) {
        this.game.msg($I("village.leader.promoted.one.kitten"));
      } else {
        this.game.msg(
          $I("village.leader.promoted.many.kittens", [result.numPromoted]),
        );
      }
    }
  }

  //Very similar to promoteKittens above, except it will keep on promoting kittens until:
  // (1) there isn't enough gold, or (2) all kittens need more xp to promote them, or (3) we have tried a certain number of times.
  promoteKittensRepeatedly() {
    const maxAttempts = 15; //How many ranks we'll try to promote at once, rather than looping forever

    let totalKittensPromoted = 0;
    for (let trials = 0; trials < maxAttempts; trials++) {
      const result = this._promoteKittensInternal();
      totalKittensPromoted += result.numPromoted;

      if (result.numPromoted == 0) {
        this.game.msg(
          $I(
            result.numNotEnoughGold
              ? "village.kittens.promotion.nogold"
              : "village.kittens.have.best.rank",
          ),
          "",
          "",
          totalKittensPromoted >
            0 /*noBullet depends on whether we've promoted at least 1 kitten*/,
        );
        break;
      }
    }
    if (totalKittensPromoted > 1) {
      this.game.msg(
        $I("village.leader.promoted.many.kittens", [totalKittensPromoted]),
      );
    } else if (totalKittensPromoted == 1) {
      this.game.msg($I("village.leader.promoted.one.kitten"));
    }
  }

  /**
   * Promote all kittens - Priority to engineer to tier craft who have a rank below tier craft
   * @return An object with the following fields:
   *         numPromoted - number - How many kittens were promoted this time around
   *         numNotEnoughGold - number - How many kittens we failed to promote due to not having enough gold
   *         numNotEnoughExp - number - How many kittens are ineligible for promotion due to not having enough exp
   */

  _promoteKittensInternal() {
    const candidates = [];
    for (let i = 0; i < this.sim.kittens.length; i++) {
      let tier = -1;
      if (this.sim.kittens[i].engineerSpeciality != null) {
        tier = this.game.workshop.getCraft(
          this.sim.kittens[i].engineerSpeciality as CraftName,
        ).tier;
        if (this.sim.kittens[i].rank >= tier) {
          //if engineer already have required rank, it go to common pool
          tier = -1;
        }
      }
      candidates.push({ kitten: this.sim.kittens[i], rank: tier });
    }

    const retVal = { numPromoted: 0, numNotEnoughGold: 0, numNotEnoughExp: 0 };

    if (candidates.length) {
      candidates.sort(function (a, b) {
        return b.rank - a.rank;
      });
      for (let i = 0; i < candidates.length; i++) {
        const result = this.sim.promote(
          candidates[i].kitten,
          candidates[i].rank > 0 ? candidates[i].rank : undefined,
        );
        if (result > 0) {
          retVal.numPromoted++;
        } else if (result === -1) {
          retVal.numNotEnoughGold++;
        } else if (result === -2) {
          retVal.numNotEnoughExp++;
        }
        //If result is zero exactly, then don't count it.
      }
    }
    return retVal;
  }

  /**
   * Both multipliers are required.
   *
   * @param value                  skill experience for the job being evaluated
   * @param masterSkillMultiplier  game.getEffect("masterSkillMultiplier")
   * @param skillMultiplier        game.getEffect("skillMultiplier")
   */

  getValueModifierPerSkill(
    value: number,
    masterSkillMultiplier: number,
    skillMultiplier: number,
  ) {
    if (this.game.challenges.isActive("anarchy")) {
      return 0;
    }

    let bonus = 0;
    switch (true) {
      case value < 100:
        break;
      case value < 500:
        bonus = 0.0125;
        break;
      case value < 1200:
        bonus = 0.025;
        break;
      case value < 2500:
        bonus = 0.045;
        break;
      case value < 5000:
        bonus = 0.075;
        break;
      case value < 9000:
        bonus = 0.125;
        break;
      default:
        bonus = 0.1875 * (1 + masterSkillMultiplier); //LDR specified in challenges.js
    }
    return bonus * (1 + skillMultiplier);
  }

  getSkillExpRange(value: number): [number, number] {
    switch (true) {
      case value < 100:
        return [0, 100];
      case value < 500:
        return [100, 500];
      case value < 2500:
        return [500, 2500];
      case value < 5000:
        return [2500, 5000];
      case value < 9000:
        return [5000, 9000];
      case value < 20000:
        return [9000, 20000];
      default:
        return [20000, value];
    }
  }
}

registerClass("classes.managers.VillageManager", VillageManager);
