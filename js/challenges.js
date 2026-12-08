// @ts-check
const buildingSensitiveChallenges = {
  tradepost: ["pacifism"],
};

const spaceBuildingSensitiveChallenges = {
  sattelite: ["blackSky"],
};

class ChallengesManager extends com.nuclearunicorn.core.TabManager {
  constructor(game) {
    super();

    /** @type {GamePage} */
    this.game = game;

    //Challenges have an optional property named "stackOptions".
    //	stackOptions is a table where the keys are the names of effects & the values are objects with parameters that control how that effect behaves when the challenge has been completed multiple times.
    //	noStack - If true, the effect is used directly from the Challenge data with no modifications at all.
    //	LDRLimit - Applies Limited Diminishing Returns (LDR) specifying the asymptotic limit.
    //	capMagnitude - The magnitude of the effect will be clamped to this value, but the sign of the effect will not be changed.
    //			If capMagnitude is combined with LDRLimit, the LDR will be applied first, then the magnitude will be capped afterwards.
    this.challenges = ChallengeData.createChallenges();

    //Register the metas with a custom provider.
    this.registerMeta(false, this.challenges, {
      getEffect: function (challenge, effectName) {
        if (!challenge.effects) {
          //Challenge has no effects defined, so just return 0 for "no effect."
          return 0;
        }
        //Get the base amount for the effect:
        let amt = challenge.effects[effectName] || 0;
        const stackOptions = (challenge.stackOptions || {})[effectName] || {}; //Get the stack options for this effect.  If it doesn't exist, get an empty object instead.
        if (stackOptions.noStack) {
          //This effect doesn't stack; use value directly from the Challenge data.
          return amt;
        }
        //Else, the effect stacks with Challenge completions.
        amt *= challenge.on;
        if (stackOptions.LDRLimit) {
          amt = game.getLimitedDR(amt, stackOptions.LDRLimit);
        }
        if (stackOptions.capMagnitude) {
          //Used for weapon efficiency in the Pacifism Challenge.
          //Clamp amt so its magnitude is no greater than capMagnitude.
          amt = Math.max(
            -stackOptions.capMagnitude,
            Math.min(stackOptions.capMagnitude, amt),
          );
        }
        return amt;
      },
    });
    this.setEffectsCachedExisting();
    this.reserves = new classes.ReservesManager(game);
    this.currentChallenge = null;

    subscribe("buildings/buildingChanged", this.onBuildingChanged.bind(this));
    subscribe("space/buildingChanged", this.onSpaceBuildingChanged.bind(this));
  }

  onBuildingChanged(name) {
    const challenges = buildingSensitiveChallenges[name];
    if (!challenges) {
      return;
    }
    this.game.updateCaches();
    for (const challengeName of challenges) {
      const challenge = this.getChallenge(challengeName);
      challenge.calculateEffects(challenge, this.game);
    }
    this.game.updateCaches();
  }

  onSpaceBuildingChanged(name) {
    const challenges = spaceBuildingSensitiveChallenges[name];
    if (!challenges) {
      return;
    }
    this.game.updateCaches();
    for (const challengeName of challenges) {
      const challenge = this.getChallenge(challengeName);
      challenge.calculateEffects(challenge, this.game);
    }
    this.game.updateCaches();
  }

  resetState() {
    for (let i = 0; i < this.challenges.length; i++) {
      this.resetStateStackable(this.challenges[i]);
    }
    this.currentChallenge = null;
    this.reserves.resetState();
  }

  /**
   * The parent class's resetStateStackable, defined in core.js, is designed for buildings.
   * Challenges are so fundamentally different that I felt it was best to write custom logic for them.
   * That way, if someone decides to call this function, it'll have well-defined behavior.
   * @param challenge The Challenge whose state will be reset to default values.
   * @return Nothing
   */
  resetStateStackable(challenge) {
    challenge.unlocked = Boolean(challenge.defaultUnlocked);
    challenge.pending = false;
    challenge.active = false;
    challenge.researched = false;
    challenge.on = 0;
  }

  save(saveData) {
    saveData.challenges = {
      challenges: this.filterMetadata(this.challenges, [
        "name",
        "researched", //deprecated
        "on",
        "unlocked",
        "active", //if currently active or not
      ]),
    };
    const kittens = [];
    for (const i in this.game.challenges.reserves.reserveKittens) {
      const kitten = this.game.challenges.reserves.reserveKittens[i].save(
        this.game.opts.compressSaveFile,
        this.game.village.jobNames,
      );
      kittens.push(kitten);
    }
    saveData.challenges.reserves = this.reserves.getSaveData();
  }

  load(saveData) {
    if (!saveData.challenges) {
      return;
    }

    this.loadMetadata(
      this.challenges,
      saveData.challenges.challenges,
      "challenges",
    );

    //legacy saves compatibility mode
    const currentChallenge = saveData.challenges.currentChallenge;
    if (currentChallenge) {
      this.getChallenge(currentChallenge).active = true;
    }

    for (let i = 0; i < this.challenges.length; i++) {
      if (this.challenges[i].researched && !this.challenges[i].on) {
        this.challenges[i].on = 1;
      }
      if (
        this.challenges[i].unlocks &&
        this.challenges[i].on &&
        !this.challenges[i].active
      ) {
        this.game.unlock(this.challenges[i].unlocks);
      }
    }
    if (saveData.challenges.reserves) {
      const kittens = saveData.challenges.reserves.reserveKittens;

      const reserveKittens = [];

      for (let i = kittens.length - 1; i >= 0; i--) {
        const kitten = kittens[i];

        const newKitten = new com.nuclearunicorn.game.village.Kitten();
        newKitten.load(kitten, this.game.village.jobNames);
        reserveKittens.unshift(newKitten);
      }
      this.game.challenges.reserves.reserveKittens = reserveKittens;
      this.game.challenges.reserves.reserveResources =
        saveData.challenges.reserves.reserveResources;
      this.game.challenges.reserves.reserveCryochambers =
        saveData.challenges.reserves.reserveCryochambers || kittens.length;
    }
  }

  update() {
    //Disable challenge if the feature flag for it is disabled
    if (!this.game.getFeatureFlag("UNICORN_TEARS_CHALLENGE")) {
      const chall = this.getChallenge("unicornTears");
      //Lock the challenge, kick the player out of it, & don't let them re-enter it.
      chall.active = false;
      chall.pending = false;
      chall.unlocked = false;
    }

    //Unlock special challenge-specific Workshop upgrades
    if (
      this.isActive("unicornTears") &&
      !this.game.workshop.get("alicornStable").unlocked &&
      this.game.resPool.get("alicorn").value >= 15
    ) {
      this.game.unlock({ upgrades: ["alicornStable"] });
    }

    //Iron Will has special rules.  Just make the UI more obvious when the game is in IW mode:
    this.getChallenge("ironWill").active = this.game.ironWill;

    //checkCompletionCondition for functions tested for completion here
    for (let i = 0; i < this.challenges.length; i++) {
      if (
        this.challenges[i].active &&
        this.challenges[i].checkCompletionCondition &&
        this.challenges[i].checkCompletionCondition(this.game)
      ) {
        this.researchChallenge(this.challenges[i].name);
      }
    }
  }

  getChallenge(name) {
    return this.getMeta(name, this.challenges);
  }
  anyChallengeActive() {
    let challengeActive = false;
    for (const i in this.challenges) {
      if (this.isActive(this.challenges[i].name)) {
        challengeActive = true;
      }
    }
    return challengeActive;
  }
  /*
		returns true if challenge currently in progress
	*/
  isActive(name) {
    return !!this.getChallenge(name).active;
  }
  /**
   * Returns the number of Challenges currently marked as pending.
   */
  getCountPending() {
    let count = 0;
    this.challenges.forEach(function (challenge) {
      count += challenge.pending ? 1 : 0;
    });
    return count;
  }
  /**
   * Returns the total number of Challenge completions.
   */
  getCountCompletions() {
    let total = 0;
    for (let i = 0; i < this.challenges.length; i += 1) {
      total += this.challenges[i].on;
    }
    return total;
  }
  /**
   * Returns the number of different Challenges completed.
   */
  getCountUniqueCompletions() {
    let total = 0;
    for (let i = 0; i < this.challenges.length; i += 1) {
      total += Number(this.challenges[i].researched);
    }
    return total;
  }

  researchChallenge(challenge) {
    if (this.isActive(challenge)) {
      this.getChallenge(challenge).researched = true;
      this.getChallenge(challenge).on += 1;
      this.getChallenge(challenge).active = false;
      this.game.msg(
        $I("challendge.btn.log.message.on.complete", [
          this.getChallenge(challenge).label,
        ]),
      );
      if (this.getChallenge(challenge).actionOnCompletion) {
        this.getChallenge(challenge).actionOnCompletion(this.game);
      }
      /*if(!this.anyChallengeActive() && !this.game.ironWill && !this.getChallenge(challenge).reserveDelay){
				this.reserves.addReserves();
			}*/
      if (this.getChallenge(challenge).unlocks) {
        this.game.unlock(this.getChallenge(challenge).unlocks);
      }
      this.game.calculateAllEffects();
    }
  }
  onRunReset() {
    for (let i = 0; i < this.challenges.length; i++) {
      if (
        this.challenges[i].active &&
        this.challenges[i].checkCompletionConditionOnReset &&
        this.challenges[i].checkCompletionConditionOnReset(this.game)
      ) {
        this.researchChallenge(this.challenges[i].name);
      }
    }
  }
  /**
   * Apply challenges marked by player as pending
   *
   * @param {boolean} isIronWillPending `true` if we try to apply pending ironWill challenge
   */
  applyPending(isIronWillPending) {
    const game = this.game;
    const winterAndPA =
      game.challenges.getChallenge("postApocalypse").pending &&
      game.challenges.getChallenge("winterIsComing").pending &&
      !isIronWillPending &&
      game.time.getVSU("cryochambers").val;
    const WPA_warning = $I(
      "challendge.btn.confirmation_postApocalypse_winterIsComing.msg",
    );
    game.ui.confirm(
      $I("challendge.btn.confirmation.title"),
      winterAndPA
        ? $I("challendge.btn.confirmation.msg") + WPA_warning
        : $I("challendge.btn.confirmation.msg"),
      function () {
        // Reset with any benefit of chronosphere (resources, kittens, etc...)
        // Should put resources and kittens to reserve HERE!
        // Kittens won't be put into reserve in post apocalypcis!
        game.challenges.onRunReset();
        game.challenges.reserves.calculateReserves(isIronWillPending);
        game.bld.get("chronosphere").val = 0;
        game.bld.get("chronosphere").on = 0;
        if (
          !game.challenges.getChallenge("postApocalypse").pending ||
          isIronWillPending
        ) {
          game.time.getVSU("cryochambers").val = 0;
          game.time.getVSU("cryochambers").on = 0;
        } else if (
          game.challenges.getChallenge("anarchy").pending &&
          this.game.village.leader
        ) {
          this.game.village.leader.isLeader = false;
          this.game.village.leader = null;
        }
        game.resetAutomatic();
      },
      function () {},
    );
  }
}

registerClass("classes.managers.ChallengesManager", ChallengesManager);

class ReservesManager {
  constructor(game) {
    this.game = game;
    this.reserveResources = null;
    this.reserveKittens = null;
    this.reserveCryochambers = 0;
    /** @type {boolean | undefined} */
    this.ironWillClaim = undefined;
  }

  resetState() {
    this.reserveResources = {};
    this.reserveKittens = [];
    this.reserveCryochambers = 0;
    /** @type {boolean | undefined} */
    this.ironWillClaim = undefined;
  }

  calculateReserveResources() {
    const saveRatio =
      this.game.bld.get("chronosphere").val > 0
        ? this.game.getEffect("resStasisRatio")
        : 0;
    if (!saveRatio) {
      return;
    }
    const reserveResources = this.game.challenges.reserves.reserveResources;
    for (const i in this.game.resPool.resources) {
      const res = this.game.resPool.resources[i];
      if (res.name == "timeCrystal") {
        continue;
      }
      const fluxCondensator = this.game.workshop.get("fluxCondensator");
      if (
        res.persists === false ||
        (res.craftable && res.name != "wood" && !fluxCondensator.researched)
      ) {
        continue; //>:
      }
      let value = 0;

      if (!res.persists) {
        if (!res.craftable || res.name == "wood") {
          value = res.value * saveRatio;
          if (res.name == "void") {
            value = Math.floor(value);
          }
        } else if (res.value > 0) {
          value = Math.sqrt(res.value) * saveRatio * 100;
        }
      }

      if (value > 0) {
        reserveResources[res.name] = Math.max(
          reserveResources[res.name] || 0,
          Math.min(value, Number.MAX_VALUE),
        );
      }
    }
    this.game.challenges.reserves.reserveResources = reserveResources;
  }

  calculateReserveKittens() {
    // Kittens won't be put into reserve in post apocalypcis!
    let reserveKittens = [];
    const cryochambers = this.game.time.getVSU("cryochambers").on;

    if (cryochambers > 0) {
      this.game.village.sim.sortKittensByExp();
      reserveKittens = this.game.village.sim.kittens.slice(-cryochambers);
      for (const i in reserveKittens) {
        delete reserveKittens[i].job;
        delete reserveKittens[i].isLeader; //two leaders at the same time would break things probably
        delete reserveKittens[i].engineerSpeciality;
      }
    }
    this.game.challenges.reserves.reserveKittens =
      this.game.challenges.reserves.reserveKittens.concat(reserveKittens);
  }

  /**
   * @param {boolean} isIronWillPending - true if we try to apply ironWill challenge
   */
  calculateReserves(isIronWillPending) {
    this.game.challenges.reserves.calculateReserveResources();
    if (
      !this.game.challenges.getChallenge("postApocalypse").pending ||
      isIronWillPending
    ) {
      this.game.challenges.reserves.calculateReserveKittens();
      this.reserveCryochambers += this.game.time.getVSU("cryochambers").on;
    }
  }

  addReserves() {
    for (const i in this.reserveResources) {
      if (i == "timeCrystal") {
        delete this.reserveResources[i];
        continue;
      }
      const resCap = this.game.resPool.get(i).maxValue;
      if (!resCap) {
        this.game.resPool.get(i).value = Math.min(
          this.game.resPool.get(i).value + this.reserveResources[i],
          Number.MAX_VALUE,
        );
      } else {
        this.game.resPool.get(i).value = Math.max(
          this.game.resPool.get(i).value,
          this.reserveResources[i],
        );
      }
      delete this.reserveResources[i];
    }

    for (const i in this.reserveKittens) {
      this.game.village.sim.kittens.push(this.reserveKittens[i]);
    }
    this.game.time.getVSU("usedCryochambers").val += this.reserveCryochambers;
    this.game.time.getVSU("usedCryochambers").on += this.reserveCryochambers;
    this.reserveCryochambers = 0;
    this.reserveKittens = [];
    if (this.game.time.getVSU("usedCryochambers").val > 0) {
      this.game.time.getVSU("usedCryochambers").unlocked = true;
    }
    this.game.msg($I("challendge.reservesReclaimed.msg"));
    //Invalidate achievements that require the player not to use Chronospheres this run.
    this.game.startedWithoutChronospheres = false;
  }

  getSaveData() {
    const kittens = [];
    for (const i in this.game.challenges.reserves.reserveKittens) {
      const kitten = this.game.challenges.reserves.reserveKittens[i].save(
        this.game.opts.compressSaveFile,
        this.game.village.jobNames,
      );
      kittens.push(kitten);
    }
    return {
      reserveKittens: kittens,
      reserveResources: this.game.challenges.reserves.reserveResources,
      ironWillClaim: this.ironWillClaim,
      reserveCryochambers: this.reserveCryochambers,
    };
  }

  reservesExist() {
    return (
      Object.keys(this.reserveResources).length || this.reserveKittens.length
    );
  }
}

registerClass("classes.ReservesManager", ReservesManager);
