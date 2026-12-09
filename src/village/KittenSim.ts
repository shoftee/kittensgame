import { Kitten } from "./Kitten";

/**
 * Detailed kitten simulation
 */
export class KittenSim {
  kittens: Kitten[];

  game: GamePage;

  /**
   * If 1 or more, will increment kitten pool
   */
  nextKittenProgress = 0;

  maxKittens = 0;

  hadKittenHunters = false;

  constructor(game: GamePage) {
    this.kittens = [];
    this.game = game;
  }

  update(kittensPerTick: number, times?: number) {
    const game = this.game;
    if (!times) {
      times = 1;
    }

    if (this.kittens.length < this.maxKittens) {
      this.nextKittenProgress += times * kittensPerTick;
      if (this.nextKittenProgress >= 1) {
        const kittensToAdd = Math.floor(this.nextKittenProgress);
        this.nextKittenProgress -= kittensToAdd;

        for (let iCat = 0; iCat < kittensToAdd; iCat++) {
          if (this.kittens.length < this.maxKittens) {
            this.addKitten();
            if (this.maxKittens <= 10 && times == 1) {
              game.msg($I("village.msg.kitten.has.joined"));
            }
          }
        }

        if (this.kittens.length >= this.maxKittens) {
          this.nextKittenProgress = 0;
        }
      }
    }

    let frequency = 1;
    if (this.kittens.length > 100) {
      frequency = 5; //update every 5 ticks
    } else if (this.kittens.length > 500) {
      frequency = 10; //update every 10 ticks
    } else if (this.kittens.length > 1000) {
      frequency = 20; //update every 10 ticks
    }

    //----- WARNING: DO NOT OVERLOOK THIS -----
    if (game.ticks % frequency != 0 && times == 1) {
      return;
    }

    // if times isn't 1, we are using fastforward, so frequency should be IGNORED
    //----- WARNING END -----
    if (times == 1) {
      // fastforward should ignore frequency.
      // Non-fastforward should take frequency into the account for skill!
      times = frequency;
    }

    const hgSkillModifier =
      this.kittens.length <= this.maxKittens
        ? 1 /
          (1 +
            this.game.getLimitedDR(this.game.getEffect("maxKittensRatio"), 1))
        : 1; // overcrowding makes it not work
    const baseSkillXP = game.workshop.get("internet").researched
      ? Math.max((this.getKittens() * hgSkillModifier) / 10000, 0.01)
      : 0.01;
    const skillXP = (baseSkillXP + game.getEffect("skillXP")) * times;
    const neuralNetworks = game.workshop.get("neuralNetworks").researched;
    const skillsCap = 20001;

    for (let i = this.kittens.length - 1; i >= 0; i--) {
      const kitten = this.kittens[i];

      // special hack that migrates kittens to the global exp
      if (!kitten.exp) {
        kitten.exp = 0;
        for (const skill in kitten.skills) {
          kitten.exp += kitten.skills[skill];
        }
      }

      // hack
      if (kitten.rank === undefined) {
        kitten.rank = 0;
      }

      // hack
      if (!kitten.trait) {
        kitten.trait = Kitten.traits[kitten.rand(Kitten.traits.length)];
      }

      if (
        kitten.job &&
        game.calendar.day >= 0 &&
        !game.challenges.isActive("anarchy")
      ) {
        // Initialisation of job's skill
        if (!kitten.skills[kitten.job]) {
          kitten.skills[kitten.job] = 0;
        }
        // Learning job's skill
        if (kitten.job != "engineer" || kitten.engineerSpeciality != null) {
          // Engineers who don't craft don't learn
          if (kitten.skills[kitten.job] < skillsCap) {
            kitten.skills[kitten.job] = Math.min(
              kitten.skills[kitten.job] + skillXP,
              skillsCap,
            );
          }
          kitten.exp += skillXP;
        }
        // Other job's skills
        if (neuralNetworks) {
          // Neural Networks Learning
          for (let j = game.village.jobs.length - 1; j >= 0; j--) {
            if (game.village.jobs[j].unlocked) {
              const job = game.village.jobs[j].name;
              const jobValue = game.village.jobs[j].value;

              if (jobValue > 0 && kitten.skills[job] !== skillsCap) {
                if (!kitten.skills[job]) {
                  kitten.skills[job] = 0;
                }

                const skillExp = times * 0.001 * jobValue;
                kitten.skills[job] = Math.min(
                  kitten.skills[job] + skillExp,
                  skillsCap,
                );
              }
            }
          }
        } else {
          // Forget other skills
          for (const skill in kitten.skills) {
            if (skill != kitten.job && kitten.skills[skill] > 0) {
              const skillExp = Math.min(times * 0.001, kitten.skills[skill]);
              kitten.skills[skill] -= skillExp;
              kitten.exp -= skillExp;
            }
          }
        }
      }
    }
  }

  addKitten() {
    const kitten = new Kitten(this.generateKittenSeed());
    this.kittens.push(kitten);
    if (this.game.village.traits.indexOf(kitten.trait) < 0) {
      this.game.village.traits.unshift(kitten.trait);
    }
    this.game.villageTab.updateTab();
    this.game.villageTab.requestCensusRefresh();

    if (this.game.kongregate) {
      this.game.kongregate.stats.submit("kittens", this.kittens.length);
    }

    (this.game.stats.getStat("totalKittens") as Stat).val++;
  }

  killKittens(amount: number) {
    if (amount > this.kittens.length) {
      amount = this.kittens.length;
    }

    (this.game.stats.getStat("kittensDead") as Stat).val += amount;

    const killed = this.kittens.splice(this.kittens.length - amount, amount);
    const village = this.game.village;

    for (let i = killed.length - 1; i >= 0; i--) {
      const kitten = killed[i];

      // fire dead kitten to keep craft worker counts in synch
      village.unassignJob(kitten);

      // remove dead kittens from government
      if (kitten === village.leader) {
        village.removeLeader();
      }
      /*if (kitten.isSenator){
				const k = village.senators.indexOf(kitten);
				if (k > -1){
					village.senators.splice(k,1);
				}
			}*/
    }
    this.game.villageTab.updateTab();
    this.game.villageTab.requestCensusRefresh();
    this.game.workshopTab.updateTab();
    this.game.village.updateResourceProduction();
    this.game.village.updateTraits();
    this.game.updateResources();
    return killed.length;
  }

  sortKittensByExp() {
    this.kittens.sort(function (a, b) {
      const rankDiff = a.rank - b.rank;
      return rankDiff != 0 ? rankDiff : a.exp - b.exp;
    });
  }

  sortKittensByFavorite() {
    this.sortKittensByExp();
    this.kittens.sort(function (a, b) {
      if (a.favorite == b.favorite) {
        return 0;
      } else {
        return a.favorite ? 1 : -1;
      }
    });
  }

  sortKittensByColor() {
    this.sortKittensByExp();
    this.kittens.sort(function (a, b) {
      if (a.color && b.color) {
        // Order it so that colored kittens are at the top
        return b.color - a.color;
      }
      if (a.color || b.color) {
        return a.color ? 1 : -1;
      }
      return 0;
    });
  }

  sortKittensByVariety() {
    this.sortKittensByExp();
    this.kittens.sort(function (a, b) {
      if (a.variety && b.variety) {
        return b.variety - a.variety;
      }
      if (a.variety || b.variety) {
        return a.variety ? 1 : -1;
      }
      return 0;
    });
  }

  getKittens() {
    return this.kittens.length;
  }

  rand(ratio: number) {
    return Math.floor(Math.random() * ratio);
  }

  generateKittenSeed() {
    return this.rand(Kitten.SEED_MAX + 1);
  }

  getSkillsSorted(skillsDict: Record<string, number>) {
    const skills: { name: string; val: number }[] = [];
    for (const skill in skillsDict) {
      skills.push({ name: skill, val: skillsDict[skill] });
    }
    skills.sort(function (a, b) {
      return b.val - a.val;
    });
    return skills;
  }

  getSkillsSortedWithJob(skillsDict: Record<string, number>, job: string) {
    const skills: { name: string; val: number }[] = [];
    for (const skill in skillsDict) {
      if (skill != job) {
        skills.push({ name: skill, val: skillsDict[skill] });
      }
    }
    skills.sort(function (a, b) {
      return b.val - a.val;
    });
    skills.unshift({ name: job, val: skillsDict[job] });
    return skills;
  }

  /**
   * Assign a job to a free kitten :
   * • With leader and register tech buy : a free kitten with Highest skill level in this job or any free if none
   * • Else : the first free kitten
   */
  assignJob(job: string, amt?: number, optimize?: boolean) {
    if (optimize === undefined) {
      optimize = true;
    }
    const freeKittens: { id: number; val?: number; leader?: boolean }[] = [];
    const optimizeJobs =
      this.game.workshop.get("register").researched &&
      this.game.village.leader &&
      optimize;

    for (let i = this.kittens.length - 1; i >= 0; i--) {
      const kitten = this.kittens[i];
      if (!kitten.job) {
        if (!optimizeJobs) {
          freeKittens.push({ id: i });
          continue;
        }
        const val = kitten.skills[job] || 0;
        freeKittens.push({ id: i, val: val, leader: kitten.isLeader });
      }
    }

    if (optimizeJobs) {
      // sort leader before other kittens with the same skill level so it gets assigned before them
      freeKittens.sort(function (a, b) {
        return (
          (b.val as number) - (a.val as number) ||
          Number(!!b.leader) - Number(!!a.leader)
        );
      });
    }

    amt = amt || 1;
    for (let i = amt - 1; i >= 0; i--) {
      if (freeKittens.length) {
        const freeKitten = freeKittens.shift() as (typeof freeKittens)[number];
        this.kittens[freeKitten.id].job = job;
      } else {
        console.error("failed to assign job", job);
      }
    }

    this.game.village.updateResourceProduction(); //out of synch, refresh instantly
  }

  /**
   * Same, but removes the least proficient worker or the first one
   * If removing engineers, prioritizes engineers who are currently crafting nothing.
   */
  removeJob(job: string, amt?: number) {
    const jobKittens: { id: number; val?: number; leader?: boolean }[] = [];
    const optimizeJobs =
      this.game.workshop.get("register").researched && this.game.village.leader;

    //Populate an array listing all kittens that have the job we care about.
    for (let i = this.kittens.length - 1; i >= 0; i--) {
      const kitten = this.kittens[i];
      if (kitten.job == job) {
        if (!optimizeJobs) {
          jobKittens.push({ id: i });
          continue;
        }
        const val = kitten.skills[job] ? kitten.skills[job] : 0;
        jobKittens.push({ id: i, val: val, leader: kitten.isLeader });
      }
    }

    if (optimizeJobs) {
      // sort leader after other kittens with the same skill level so it gets unassigned after them
      // probably a bad idea to sort 50K kittens
      jobKittens.sort(function (a, b) {
        return (
          (a.val as number) - (b.val as number) ||
          Number(!!a.leader) - Number(!!b.leader)
        );
      });
    }

    amt = amt || 1;

    if (job == "engineer") {
      // Prioritize removing kittens that are crafting nothing.
      for (let i = 0; i < jobKittens.length; i += 1) {
        if (amt < 1) {
          // We don't need to remove any more kittens.
          break;
        }
        const kitten = this.kittens[jobKittens[i].id];
        if (!kitten.engineerSpeciality) {
          jobKittens.splice(i, 1); //Delete element from middle of array
          this.game.village.unassignJob(kitten);
          amt -= 1; // Decrement counter of kittens to unassign.
          i -= 1; // Shift index so we don't accidentally skip any array elements.
        }
      }
    }

    for (let i = amt - 1; i >= 0; i--) {
      if (jobKittens.length) {
        const workingKitten = jobKittens.shift() as (typeof jobKittens)[number],
          kitten = this.kittens[workingKitten.id];

        this.game.village.unassignJob(kitten);
      } else {
        console.error("failed to remove job", job);
      }
    }

    // out of synch, refresh instantly
    this.game.village.updateResourceProduction();
    if (job == "engineer") {
      this.game.workshopTab.updateTab();
    }
  }

  assignCraftJob(craft: CraftRecipe) {
    const optimizeJobs =
      this.game.workshop.get("register").researched && this.game.village.leader
        ? true
        : false;

    const freeKittens: { id: number; val?: number; rank?: number }[] = [];
    for (let i = this.kittens.length - 1; i >= 0; i--) {
      const kitten = this.kittens[i];
      if (kitten.job == "engineer" && !kitten.engineerSpeciality) {
        if (optimizeJobs) {
          const val = kitten.skills["engineer"] ? kitten.skills["engineer"] : 0;
          freeKittens.push({ id: i, val: val, rank: kitten.rank });
        } else {
          freeKittens.push({ id: i });
        }
      }
    }

    if (optimizeJobs) {
      freeKittens.sort(function (a, b) {
        return (b.val as number) - (a.val as number);
      });
      freeKittens.sort(function (a, b) {
        return (b.rank as number) - (a.rank as number);
      });
    }

    if (freeKittens.length) {
      this.kittens[freeKittens[0].id].engineerSpeciality = craft.name;
      if (craft.name == "wood") {
        this.game.achievements.unlockBadge("evergreen");
      }
      return true;
    } else {
      // TODO: check free kittens and compare them with game.village.getFreeEngineers()
      //------------- hack start (todo: remove me someday -----
      /*if (this.game.village.getFreeEngineers() > 0){
				const job = this.game.village.getJob("engineer"),
					amt = job.value;
				for (let i = 0; i< amt; i++) {
					this.game.village.sim.removeJob("engineer");
				}
			}*/
      //------------ 	hack end -------------
      return false;
    }
  }

  unassignCraftJob(craft: CraftRecipe) {
    const optimization =
      this.game.workshop.get("register").researched &&
      this.game.village.leader != undefined
        ? true
        : false;

    const jobKittens: { id: number; val?: number; rank?: number }[] = [];
    for (let i = this.kittens.length - 1; i >= 0; i--) {
      const kitten = this.kittens[i];
      if (kitten.job == "engineer" && kitten.engineerSpeciality == craft.name) {
        if (optimization) {
          const val = kitten.skills["engineer"] ? kitten.skills["engineer"] : 0;
          jobKittens.push({ id: i, val: val, rank: kitten.rank });
        } else {
          jobKittens.push({ id: i });
        }
      }
    }
    if (optimization) {
      jobKittens.sort(function (a, b) {
        return (b.val as number) - (a.val as number);
      });
      jobKittens.sort(function (a, b) {
        return (b.rank as number) - (a.rank as number);
      });
    }

    if (jobKittens.length) {
      this.kittens[jobKittens[jobKittens.length - 1].id].engineerSpeciality =
        null;
      return true;
    } else {
      return false;
    }
  }

  unassignCraftJobIfEngineer(job: string | null, kitten: Kitten) {
    if (job == "engineer" && kitten.engineerSpeciality) {
      const craft = this.game.workshop.getCraft(kitten.engineerSpeciality);
      if (craft && (craft.value as number) > 0) {
        (craft.value as number)--;
      }
    }
    kitten.engineerSpeciality = null; //ah sanity checks
  }

  clearCraftJobs() {
    for (let i = this.kittens.length - 1; i >= 0; i--) {
      this.kittens[i].engineerSpeciality = null;
    }
  }

  /**
   * Attempts to promote a given kitten either once or to a given rank.
   * @param kitten The kitten we want to promote.
   * @param rank Number (optional).  The rank we want to promote the kitten to.
   *      If this is not supplied at all, we attempt to promote the kitten by 1 rank.
   *      If this is less than or equal to the current rank, nothing will happen & this function will return 0.
   *      If this is greater than the current rank, we will see if we can promote the kitten directly to the specified rank.
   *           If we can, then do so.
   *           If we can't, then instead, try to promote the kitten by 1 rank.
   * @return A number, with a code representing the following.
   *      Returns 1 if the kitten was promoted.  We do not differentiate here between being promoted 1 rank or being promoted many.
   *      Returns 0 if the kitten wasn't promoted due to already having the required rank or due to being in the Anarchy challenge.
   *      Returns -1 if the kitten was eligible for promotion, but we couldn't because we didn't have enough gold.
   *      Returns -2 if the kitten was not eligible for promotion at all (i.e. not enough exp).
   */
  promote(kitten: Kitten, rank?: number): number {
    if (!kitten) {
      // Quietly do nothing if kitten is null
      return 0;
    }

    if (this.game.challenges.isActive("anarchy")) {
      return 0;
    }

    const kittenRank = kitten.rank;
    let rankDiff;
    if (typeof rank == "undefined") {
      rank = kitten.rank + 1;
      rankDiff = 1;
    } else if (typeof rank == "number") {
      rankDiff = rank - kittenRank;
    } else {
      console.error(
        "Invalid rank supplied to the promote function.  Number expected, got " +
          typeof rank +
          ".",
      );
      return 0;
    }

    if (rankDiff <= 0) {
      // Already reached the rank we want!
      return 0;
    }

    const expToPromote = this.expToPromote(kittenRank, rank, kitten.exp);
    const goldToPromote = this.goldToPromote(
      kittenRank,
      rank,
      this.game.resPool.get("gold").value,
    );

    if (expToPromote[0] && goldToPromote[0]) {
      kitten.rank = rank;
      kitten.exp -= expToPromote[1];
      this.game.resPool.addResEvent("gold", -goldToPromote[1]);
      return 1;
    } else if (rankDiff > 1) {
      // If rank is unreachable, try one rank
      return this.promote(kitten);
    } else if (expToPromote[0] && !goldToPromote[0]) {
      return -1;
    }
    // Else, the kitten wasn't eligible for promotion even by 1 rank.
    return -2;
  }

  /** @returns {[boolean, number]} */
  expToPromote(
    rankBase: number,
    rankFinal: number,
    expNeeded: number,
  ): [boolean, number] {
    let expToPromote = 0;
    for (let i = 0; i < rankFinal - rankBase; i++) {
      expToPromote += this.game.village.getRankExp(rankBase + i);
    }

    if (expToPromote > expNeeded) {
      return [false, 0];
    } else {
      return [true, expToPromote];
    }
  }

  /** @returns {[boolean, number]} */
  goldToPromote(
    rankBase: number,
    rankFinal: number,
    goldNeeded: number,
  ): [boolean, number] {
    let goldToPromote = 0;
    for (let i = 0; i < rankFinal - rankBase; i++) {
      goldToPromote += 25 * (rankBase + i + 1);
    }
    if (goldToPromote > goldNeeded) {
      return [false, 0];
    } else {
      return [true, goldToPromote];
    }
  }

  /**
   * Checks whether we have met all the conditions to be able to promote a given kitten.
   * @param kitten A kitten object.
   * @return {boolean}
   */
  canPromote(kitten: Kitten) {
    if (
      typeof kitten !== "object" ||
      typeof kitten.exp !== "number" ||
      typeof kitten.rank !== "number"
    ) {
      console.error(
        "Invalid argument for canPromote(kitten)--this ain't a kitten.",
      );
    }
    if (this.game.challenges.isActive("anarchy")) {
      return false;
    }
    const expToPromote = this.game.village.getRankExp(kitten.rank);
    const goldToPromote = 25 * (kitten.rank + 1);

    return (
      kitten.exp >= expToPromote &&
      this.game.resPool.get("gold").value >= goldToPromote
    );
  }

  clearJobs(hard?: boolean) {
    for (let i = this.kittens.length - 1; i >= 0; i--) {
      const kitten = this.kittens[i];
      if (hard || kitten.job != "engineer") {
        // only fire engineers if hard flag is passed
        kitten.job = null;
        kitten.engineerSpeciality = null;
      }
    }
  }
}

registerClass("classes.village.KittenSim", KittenSim);
