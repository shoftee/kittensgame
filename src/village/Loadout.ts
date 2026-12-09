import VillageData from "../data/village-data";
export class LoadoutController {
  game: GamePage;
  loadouts: Loadout[];
  defaultLoadouts: Partial<Loadout>[];

  constructor(game: GamePage) {
    this.game = game;
    this.loadouts = [];
    this.defaultLoadouts = VillageData.createDefaultLoadouts();
  }

  toggleDefaultLoadouts() {
    let showLoadout = true;

    for (let i = this.loadouts.length - 1; i >= 0; i--) {
      const loadout = this.loadouts[i];
      if (loadout.isDefault) {
        showLoadout = false;
        this.loadouts.splice(i, 1);
      }
    }

    if (showLoadout) {
      for (let i = this.defaultLoadouts.length - 1; i >= 0; i--) {
        const defaultLoadout = this.defaultLoadouts[i];
        const newLoadout = new Loadout(this.game, true);
        for (const j in defaultLoadout) {
          const property = defaultLoadout[j as keyof Loadout];
          (newLoadout as unknown as Record<string, unknown>)[j] = property;
        }
        this.loadouts.unshift(newLoadout);
      }
    }
    this.game.render();
  }
}

registerClass("classes.village.LoadoutController", LoadoutController);

export class Loadout {
  game: GamePage;
  title: string | null;
  leaderTrait: GamePopTrait | null;
  leaderJob?: JobName | null;
  pinned: boolean;
  isDefault: boolean;
  lastSelected: boolean;
  jobs: { name: JobName; value: number }[];
  engineerJobs: { craft: CraftName; value: number; tier?: number }[];

  constructor(game: GamePage, isDefault?: boolean) {
    this.title = null;
    this.leaderTrait = null;
    this.pinned = false;
    this.isDefault = false;
    this.lastSelected = false;

    this.game = game;
    this.jobs = [];
    this.engineerJobs = [];

    if (!isDefault) {
      this.saveLoadout();
    }
  }

  save() {
    const saveJobs: Record<string, Loadout["jobs"][number]> = {};
    for (const i in this.jobs) {
      if (this.jobs[i].value > 0) {
        saveJobs[i] = this.jobs[i];
      }
    }

    const saveEngineerJobs: Record<string, Loadout["engineerJobs"][number]> =
      {};
    for (const i in this.engineerJobs) {
      if (this.engineerJobs[i].value > 0) {
        saveEngineerJobs[i] = this.engineerJobs[i];
      }
    }

    return {
      title: this.title,
      jobs: saveJobs,
      engineerJobs: saveEngineerJobs,
      leaderTrait: this.leaderTrait,
      leaderJob: this.leaderJob,
      pinned: this.pinned,
      isDefault: this.isDefault,
      lastSelected: this.lastSelected,
    };
  }

  load(data: Loadout) {
    this.title = data.title;
    this.jobs = data.jobs;
    this.engineerJobs = data.engineerJobs;
    this.leaderTrait = data.leaderTrait;
    this.leaderJob = data.leaderJob;
    this.pinned = data.pinned;
    this.isDefault = data.isDefault;
    this.lastSelected = data.lastSelected;
  }

  saveLoadout(setDefault?: boolean) {
    if (setDefault) {
      this.isDefault = false;
    }

    this.jobs = [];
    this.engineerJobs = [];

    if (this.game.village.leader) {
      this.leaderTrait = this.game.village.leader.trait;
      this.leaderJob = this.game.village.leader.job as JobName | null;
    }

    for (const i in this.game.village.jobs) {
      const job = this.game.village.jobs[i];
      if (job.unlocked) {
        this.jobs.push({ name: job.name, value: job.value });
      }
    }

    if (this.jobs && !this.title) {
      let tempJobs: Loadout["jobs"] = Object.create(this.jobs);
      tempJobs = tempJobs.sort(function (a, b) {
        return b.value - a.value;
      });
      if (tempJobs[0].value > 0) {
        this.title = this.game.village.getJob(tempJobs[0].name).title;
      } else {
        this.title = $I("village.btn.loadout.empty");
      }
    }

    if (this.game.village.getJob("engineer").unlocked) {
      const crafts = this.game.workshop.crafts;
      for (let i = crafts.length - 1; i >= 0; i--) {
        if ((crafts[i].value as number) > 0) {
          this.engineerJobs.push({
            craft: crafts[i].name,
            value: crafts[i].value as number,
          });
        }
      }
    }
  }

  assignLoadoutLeader(
    kittens: GamePop[],
    leaderJob: JobName | null | undefined,
  ) {
    if (
      this.leaderTrait &&
      !this.game.challenges.isActive("anarchy") &&
      this.game.science.get("civil").researched
    ) {
      // Check if anarchy is active and if Civil Service if researched
      for (let i = kittens.length - 1; i >= 0; i--) {
        if (kittens[i].trait.name == this.leaderTrait.name) {
          if (leaderJob) {
            kittens[i].job = leaderJob;
            // Have to increase the job value, else the getFreeKittens
            // function works incorrectly.
            // TODO: Maybe make a function to assign a kitten to a specific job
            this.game.village.getJob(leaderJob).value++;
          }
          this.game.village.makeLeader(kittens[i]);

          break;
        }
      }
      if (!this.game.village.leader) {
        if (leaderJob) {
          kittens[kittens.length - 1].job = leaderJob;
          this.game.village.getJob(leaderJob).value++;
        }
        this.game.village.makeLeader(kittens[kittens.length - 1]);
      }
    }
  }

  setLoadout(_setLeader?: boolean) {
    this.game.village.clearJobs(true);
    if (this.game.village.leader) {
      this.game.village.leader.isLeader = false;
      this.game.village.leader = null;
    }
    const loadouts = this.game.village.loadoutController.loadouts;
    for (const i in loadouts) {
      loadouts[i].lastSelected = false;
    }
    // Used for highlighting the last picked loadout
    this.lastSelected = true;

    const kittens = this.game.village.sim.kittens;
    const workCapableKittens = this.game.village.getDiligentKittens();
    let loadoutJobsSum = 0;
    const jobsFiltered = [];
    let leaderJob = this.leaderJob;
    const jobs = this.jobs;

    for (const i in jobs) {
      const job = jobs[i];

      if (this.game.village.getJob(job.name).unlocked && job.value > 0) {
        // Check if the job is unlocked
        const jobLimit = this.game.village.getJobLimit(job.name);
        if (jobLimit > 0) {
          // If the job limit is 0 (No factories built for engineers), then don't add it
          loadoutJobsSum += job.value;
          const filteredJob = {
            name: job.name,
            value: job.value,
            jobLimit: this.game.village.getJobLimit(job.name),
          };
          if (filteredJob.name == "engineer") {
            jobsFiltered.unshift(filteredJob);
          } else {
            jobsFiltered.push(filteredJob);
          }
        } else if (job.name == leaderJob) {
          leaderJob = null;
        }
      } else if (job.name == leaderJob) {
        leaderJob = null;
      }
    }
    const initialJobRatio = workCapableKittens / loadoutJobsSum;

    // Check if Order of the stars is active. If it is, change the leader job to priest
    const theocracy = this.game.science.getPolicy("theocracy");
    if (theocracy.researched && theocracy.requiredLeaderJob != leaderJob) {
      leaderJob = this.game.village.getJob(
        theocracy.requiredLeaderJob as JobName,
      ).name;
    }
    if (!leaderJob) {
      if (jobsFiltered.length) {
        // If there was no leaderJob or it was filtered out,
        // set the first job from the filtered list (usually woodcutter)
        leaderJob = jobsFiltered[0].name;
      }
    }

    // Sort kittens so the leader is assigned the highest possible rank
    this.game.village.sim.sortKittensByExp();
    this.assignLoadoutLeader(kittens, leaderJob);

    let limitedJobs = 0;
    for (const i in jobsFiltered) {
      // Check the filtered jobs if they are limited (engineers due to factories).
      // If the kittens assigned would be over the limit, assign the limit and
      // remove the job from the filter
      const job = jobsFiltered[i];
      let jobLimit = job.jobLimit;
      if (jobLimit < job.value * initialJobRatio && jobLimit > 0) {
        if (leaderJob == job.name && this.leaderTrait) {
          // If the leader was assigned this job, we need to assign one less kitten.
          // leaderTrait checks if a leader is saved in the loadout
          jobLimit--;
        }
        if (jobLimit > 0) {
          this.game.village.assignJob(
            this.game.village.getJob(job.name),
            jobLimit,
            false,
          );
          loadoutJobsSum -= job.value;
          jobsFiltered.splice(jobsFiltered.indexOf(job), 1);
          limitedJobs += jobLimit;
        }
      } else if (leaderJob == job.name && jobsFiltered && jobLimit <= 0) {
        // If the job limit is 0 (No Factories built) set another job
        leaderJob = jobsFiltered[0].name;
      }
    }

    // Assign jobs
    const adjustedJobRatio =
      (workCapableKittens - limitedJobs) / loadoutJobsSum;
    for (const i in jobsFiltered) {
      jobsFiltered[i].value *= adjustedJobRatio;
    }

    for (const i in jobsFiltered) {
      let optimize = true;
      const job = jobsFiltered[i];
      // 1 less, so all jobs are assigned to at least 1 kitten later
      const valueFiltered = Math.floor(job.value) - 1;

      if (job.name == "engineer") {
        optimize = false;
      }
      if (valueFiltered > 0) {
        this.game.village.assignJob(
          this.game.village.getJob(job.name),
          valueFiltered,
          optimize,
        );
      }
    }

    for (const i in jobsFiltered) {
      // Assign at least 1 kitten to all jobs
      if (jobsFiltered[i].name != "engineer") {
        // Engineers will only be assigned to the highest ranks
        this.game.village.assignJob(
          this.game.village.getJob(jobsFiltered[i].name),
          1,
        );
      }
    }

    let freeKittens = this.game.village.getFreeKittens();

    if (freeKittens && jobsFiltered.length) {
      // Assign remaining kittens due to Math.floor being used
      for (const i in jobsFiltered) {
        if (freeKittens > 0) {
          const job = jobsFiltered[i];
          this.game.village.assignJob(this.game.village.getJob(job.name), 1);
          freeKittens--;
        } else {
          break;
        }
      }
    }

    // Assign engineers
    const craftsFiltered = [];
    let craftsSum = 0;
    for (const i in this.engineerJobs) {
      const engineerJob = this.engineerJobs[i];
      const craft = this.game.workshop.getCraft(engineerJob.craft);
      engineerJob.tier = craft.tier;

      if (craft.unlocked && engineerJob.value > 0) {
        craftsSum += engineerJob.value;
        craftsFiltered.push(engineerJob);
      }
    }

    const engineerRatio = this.game.village.getFreeEngineers() / craftsSum;

    craftsFiltered.sort(function (a, b) {
      return (b.tier as number) - (a.tier as number);
    });

    for (const i in craftsFiltered) {
      const craft = craftsFiltered[i];

      // 1 less, so all craft jobs are assigned at least 1 kitten later
      const craftValueFiltered = Math.floor(engineerRatio * craft.value) - 1;
      if (craftValueFiltered > 0) {
        this.assignCraftJob(
          this.game.workshop.getCraft(craft.craft),
          craftValueFiltered,
        );
      }
    }

    for (const i in craftsFiltered) {
      // Assign at least 1 kitten to all craft jobs
      this.assignCraftJob(
        this.game.workshop.getCraft(craftsFiltered[i].craft),
        1,
      );
    }

    let freeEngineers = this.game.village.getFreeEngineers();

    if (freeEngineers && craftsFiltered.length) {
      // Assign remaining kittens due to Math.floor.
      for (const i in craftsFiltered) {
        if (freeEngineers > 0) {
          this.assignCraftJob(
            this.game.workshop.getCraft(craftsFiltered[i].craft),
            1,
          );
          freeEngineers--;
        } else {
          break;
        }
      }
    }
    //this.game.village.optimizeJobs();
    this.game.render();
  }

  assignCraftJob(craft: CraftRecipe, value: number) {
    const valueCorrected =
      this.game.village.getFreeEngineers() > value
        ? value
        : this.game.village.getFreeEngineers();

    let valueAdded = 0;
    for (let i = 0; i < valueCorrected; i++) {
      const success = this.game.village.sim.assignCraftJob(craft);

      if (success) {
        valueAdded += 1;
      } else {
        break;
      }
    }
    craft.value = (craft.value as number) + valueAdded;
  }

  renameLoadout() {
    const self = this;
    this.game.ui.prompt("", this.title ?? "", function (textToDisplay) {
      if (!textToDisplay) {
        return;
      }
      textToDisplay = textToDisplay.substring(0, 25);
      self.title = textToDisplay;
      self.game.render();
    });
  }

  getLoadoutJobsSum() {
    let loadoutJobsSum = 0;
    for (const i in this.jobs) {
      const job = this.jobs[i];
      loadoutJobsSum += job.value;
    }
    return loadoutJobsSum;
  }

  getLoadoutEngineerJobsSum() {
    let engineerJobsSum = 0;
    for (const i in this.engineerJobs) {
      const job = this.engineerJobs[i];
      engineerJobsSum += job.value;
    }
    return engineerJobsSum;
  }
}

registerClass("com.nuclearunicorn.game.village.Loadout", Loadout);
