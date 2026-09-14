// @ts-check
dojo.declare(
  "classes.managers.ChallengesManager",
  com.nuclearunicorn.core.TabManager,
  {
    constructor: function (game) {
      this.game = game;
      //Register the metas with a custom provider.
      this.registerMeta(false, this.challenges, {
        getEffect: function (challenge, effectName) {
          if (!challenge.effects) {
            //Challenge has no effects defined, so just return 0 for "no effect."
            return 0;
          }
          //Get the base amount for the effect:
          var amt = challenge.effects[effectName] || 0;
          var stackOptions = (challenge.stackOptions || {})[effectName] || {}; //Get the stack options for this effect.  If it doesn't exist, get an empty object instead.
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
    },

    currentChallenge: null,

    //Challenges have an optional property named "stackOptions".
    //stackOptions is a table where the keys are the names of effects & the values are objects with parameters that control how that effect behaves when the challenge has been completed multiple times.
    //	noStack - If true, the effect is used directly from the Challenge data with no modifications at all.
    //	LDRLimit - Applies Limited Diminishing Returns (LDR) specifying the asymptotic limit.
    //	capMagnitude - The magnitude of the effect will be clamped to this value, but the sign of the effect will not be changed.
    //			If capMagnitude is combined with LDRLimit, the LDR will be applied first, then the magnitude will be capped afterwards.
    challenges: [
      {
        name: "ironWill",
        label: $I("challendge.ironWill.label"),
        description: $I("challendge.ironWill.desc"),
        effectDesc: $I("challendge.ironWill.effect.desc"),
        defaultUnlocked: true,
      },
      {
        name: "winterIsComing",
        label: $I("challendge.winterIsComing.label"),
        description: $I("challendge.winterIsComing.desc"),
        effectDesc: $I("challendge.winterIsComing.effect.desc"),
        defaultUnlocked: true,
        upgrades: {
          buildings: ["pasture"],
        },
        effects: {
          springCatnipRatio: 0.05,
          summerSolarFarmRatio: 0.05,
          coldChance: 0,
          coldHarshness: 0,
        },
        stackOptions: {
          springCatnipRatio: { LDRLimit: 2 },
          summerSolarFarmRatio: { LDRLimit: 2 },
          coldChance: { LDRLimit: 0.825 },
          coldHarshness: { LDRLimit: 1 },
        },
        calculateEffects: function (self, game) {
          if (self.active) {
            self.effects["springCatnipRatio"] = 0;
            self.effects["summerSolarFarmRatio"] = 0;
            self.effects["coldChance"] = 0.05;
            self.effects["coldHarshness"] = -0.02;
          } else {
            self.effects["springCatnipRatio"] = 0.05;
            self.effects["summerSolarFarmRatio"] = 0.05;
            self.effects["coldChance"] = 0;
            self.effects["coldHarshness"] = 0;
          }
        },
        checkCompletionCondition: function (game) {
          return game.space.getPlanet("helios").reached;
        },
      },
      {
        name: "anarchy",
        label: $I("challendge.anarchy.label"),
        description: $I("challendge.anarchy.desc"),
        effectDesc: $I("challendge.anarchy.effect.desc"),
        defaultUnlocked: true,
        effects: {
          masterSkillMultiplier: 0.2,
          kittenLaziness: 0,
        },
        stackOptions: {
          masterSkillMultiplier: { LDRLimit: 4 },
          kittenLaziness: { LDRLimit: 0.25, noStack: true },
        },
        calculateEffects: function (self, game) {
          if (self.active) {
            self.effects["masterSkillMultiplier"] = 0;
            self.effects["kittenLaziness"] =
              0.5 +
              game.getLimitedDR(
                0.05 * self.on,
                self.stackOptions["kittenLaziness"].LDRLimit,
              );
          } else {
            self.effects["masterSkillMultiplier"] = 0.2;
            self.effects["kittenLaziness"] = 0;
          }
        },
        checkCompletionCondition: function (game) {
          return game.bld.get("aiCore").val > 0;
        },
        actionOnCompletion: function (game) {
          game.villageTab.requestCensusRefresh(); //Just in case the player is looking at the village tab when it happens.
        },
      },
      {
        name: "energy",
        label: $I("challendge.energy.label"),
        description: $I("challendge.energy.desc"),
        effectDesc: $I("challendge.energy.effect.desc"),
        effects: {
          energyConsumptionRatio: -0.02,
          energyConsumptionIncrease: 0,
        },
        stackOptions: {
          energyConsumptionRatio: { LDRLimit: 1 },
        },
        calculateEffects: function (self, game) {
          if (self.active) {
            self.effects["energyConsumptionRatio"] = 0;
            self.effects["energyConsumptionIncrease"] = 0.1;
          } else {
            self.effects["energyConsumptionRatio"] = -0.02;
            self.effects["energyConsumptionIncrease"] = 0;
          }
        },
        checkCompletionCondition: function (game) {
          return (
            game.bld.get("pasture").val > 0 &&
            game.bld.get("pasture").stage == 1 &&
            game.bld.get("aqueduct").val > 0 &&
            game.bld.get("aqueduct").stage == 1 &&
            game.bld.get("steamworks").val > 0 &&
            game.bld.get("magneto").val > 0 &&
            game.bld.get("reactor").val > 0 &&
            game.space.getBuilding("sattelite").val > 0 &&
            game.workshop.get("solarSatellites").researched &&
            game.space.getBuilding("sunlifter").val > 0 &&
            game.space.getBuilding("tectonic").val > 0 &&
            game.space.getBuilding("hrHarvester").val > 0
          );
        },
      },
      {
        name: "atheism",
        label: $I("challendge.atheism.label"),
        description: $I("challendge.atheism.desc"),
        effectDesc: $I("challendge.atheism.effect.desc"),
        effects: {
          faithSolarRevolutionBoost: 0.1,
          cultureMaxChallenge: 0,
          scienceMaxChallenge: 0,
          manpowerMaxChallenge: 0,
          challengeHappiness: 0,
        },
        stackOptions: {
          faithSolarRevolutionBoost: { LDRLimit: 4 },
        },
        calculateEffects: function (self, game) {
          if (self.active) {
            self.effects["faithSolarRevolutionBoost"] = 0;
            self.effects["cultureMaxChallenge"] = -250;
            self.effects["scienceMaxChallenge"] = -500;
            self.effects["challengeHappiness"] = -0.5;
            self.effects["manpowerMaxChallenge"] = -125;
          } else {
            self.effects["faithSolarRevolutionBoost"] = 0.1;
            self.effects["cultureMaxChallenge"] = 0;
            self.effects["scienceMaxChallenge"] = 0;
            self.effects["challengeHappiness"] = 0;
            self.effects["manpowerMaxChallenge"] = 0;
          }
        },
        checkCompletionConditionOnReset: function (game) {
          return (
            game.time.getVSU("cryochambers").on > 0 ||
            game.bld.get("stasisPod").on > 0
          );
        },
        actionOnCompletion: function (game) {
          if (game.ironWill) {
            game.achievements.unlockBadge("ivoryTower");
          }
        },
        reserveDelay: true,
      },
      {
        name: "1000Years",
        label: $I("challendge.1000Years.label"),
        description: $I("challendge.1000Years.desc"),
        effectDesc: $I("challendge.1000Years.effect.desc"),
        effects: {
          shatterCostReduction: -0.02,
          shatterCostIncreaseChallenge: 0,
          shatterVoidCost: 0,
          temporalPressCap: 0,
          heatEfficiency: 0.1,
          heatCompression: 0.05,
        },
        stackOptions: {
          shatterCostReduction: { LDRLimit: 1 },
          heatEfficiency: { capMagnitude: 3 },
        },
        calculateEffects: function (self, game) {
          if (self.active) {
            self.effects["shatterCostReduction"] = 0;
            self.effects["shatterCostIncreaseChallenge"] = 0.5;
            self.effects["shatterVoidCost"] = 0.4;
            self.effects["temporalPressCap"] = 0;
            self.effects["heatEfficiency"] = 0;
            self.effects["heatCompression"] = 0;
          } else {
            self.effects["shatterCostReduction"] = -0.02;
            self.effects["shatterCostIncreaseChallenge"] = 0;
            self.effects["shatterVoidCost"] = 0;
            self.effects["temporalPressCap"] = 10;
            self.effects["heatEfficiency"] = 0.1;
            self.effects["heatCompression"] = 0.05;
          }
          game.upgrade(self.upgrades); //this is a hack, might need to think of a better sollution later
        },
        upgrades: {
          chronoforge: ["temporalPress"],
        },
        unlocks: {
          chronoforge: ["temporalPress"],
        },
      },
      {
        name: "blackSky",
        label: $I("challendge.blackSky.label"),
        description: $I("challendge.blackSky.desc"),
        effectDesc: $I("challendge.blackSky.effect.desc"),
        effects: {
          corruptionBoostRatioChallenge: 0.1,
          bskSattelitePenalty: 0,
        },
        stackOptions: {
          corruptionBoostRatioChallenge: { LDRLimit: 2 },
          bskSattelitePenalty: { LDRLimit: 30 },
        },
        calculateEffects: function (self, game) {
          if (self.active) {
            self.effects["corruptionBoostRatioChallenge"] = 0;
            self.effects["bskSattelitePenalty"] =
              0.1 * (game.ironWill ? 0 : self.on || 0);
            game.bld.getBuildingExt("calciner").meta.priceRules = true;
          } else {
            self.effects["corruptionBoostRatioChallenge"] = 0.1;
            self.effects["bskSattelitePenalty"] = 0;
            game.bld.getBuildingExt("calciner").meta.priceRules = undefined;
          }
          game.upgrade(self.upgrades);
        },
        checkCompletionCondition: function (game) {
          return (
            game.space.getBuilding("spaceBeacon").val >
            (game.challenges.getChallenge("blackSky").on || 0)
          );
        },
        upgrades: {
          zigguratUpgrades: ["marker"],
        },
      },
      {
        name: "pacifism",
        label: $I("challendge.pacifism.label"),
        description: $I("challendge.pacifism.desc"),
        effectDesc: $I("challendge.pacifism.effect.desc"),
        effects: {
          alicornPerTickRatio: 0.1,
          tradeKnowledge: 1,
          weaponEfficency: 0,
          policyFakeBought: 0,
          embassyFakeBought: 0,
          steamworksFakeBought: 0,
          tradeKnowledgeRatio: 0,
        },
        stackOptions: {
          tradeKnowledgeRatio: { noStack: true },
          weaponEfficency: { capMagnitude: 1 },
        },
        calculateEffects: function (self, game) {
          if (self.active) {
            self.effects["alicornPerTickRatio"] = 0;
            self.effects["tradeKnowledge"] = 0;
            self.effects["weaponEfficency"] = -0.1; //after 10 completions weapons WILL be useles; no LDR >:3
            self.effects["policyFakeBought"] = 1;
            self.effects["embassyFakeBought"] = 1;
            self.effects["steamworksFakeBought"] =
              Math.floor(1.5 * self.on || 1) / (self.on || 1);
            self.effects["tradeKnowledgeRatio"] = 0;
            game.bld.getBuildingExt("steamworks").meta.priceRules = true;
          } else {
            self.effects["alicornPerTickRatio"] = 0.1;
            self.effects["tradeKnowledge"] = 1;
            self.effects["weaponEfficency"] = 0;
            self.effects["policyFakeBought"] = 0;
            self.effects["embassyFakeBought"] = 0;
            self.effects["steamworksFakeBought"] = 0;
            self.effects["tradeKnowledgeRatio"] =
              self.getTradeBonusEffect(game);
            game.bld.getBuildingExt("steamworks").meta.priceRules = undefined;
          }
          game.upgrade(self.upgrades); //this is a hack, might need to think of a better sollution later
        },
        updateTradeKnowledgeRatio: function (self, game) {
          self.effects["tradeKnowledgeRatio"] = self.getTradeBonusEffect(game);
        },
        checkCompletionConditionOnReset: function (game) {
          // hack: this code is here as a sort of general "code that runs on
          // reset when pacifism is active" hook. it intentionally does not
          // require the completion condition to actually be met. (otherwise
          // it might be too difficult to get this basge if one already has
          // a lot of pacifism completions.)
          if (game.diplomacy.baseManpowerCost > 0) {
            // BSK+IW precaution
            if (
              !game.village.sim.hadKittenHunters &&
              game.stats.getStatCurrent("totalTrades").val > 0
            ) {
              game.achievements.unlockBadge("cleanPaws");
            }
          }

          return game.science.getPolicy("outerSpaceTreaty").researched;
        },
        upgrades: {
          upgrades: ["compositeBow", "crossbow", "railgun"],
        },
        reserveDelay: true,
        getTradeBonusEffect: function (game) {
          var self = game.challenges.getChallenge("pacifism");
          if (!self.on || game.challenges.isActive("pacifism")) {
            return 0;
          }
          var tradepost = game.bld.getBuildingExt("tradepost").meta;
          var tradeKnowledge = game.getEffect("tradeKnowledge");
          var tradepostLimit =
            (7 + tradeKnowledge * 3) * (0.99 + tradeKnowledge * 0.01);
          var tradepostRatioLimit = game.getLimitedDR(
            0.099 + tradeKnowledge * 0.0075,
            0.25,
          );
          return (
            tradepost.effects["tradeRatio"] *
            Math.min(tradepostLimit, tradepost.val * tradepostRatioLimit)
          );
        },
      },
      {
        name: "unicornTears",
        label: $I("challendge.unicornTears.label"),
        description: $I("challendge.unicornTears.desc"),
        effectDesc: $I("challendge.unicornTears.effect.desc"),
        effects: {
          bonfireTearsPriceRatioChallenge: 0,
          scienceTearsPricesChallenge: 0,
          workshopTearsPricesChallenge: 0,
          cathPollutionPerTearOvercapped: 0, //Overcapped unicorn tears evaporate into a smoky substance
          unicornsMax: 0,
          tearsMax: 0,
          alicornMax: 0,
          zigguratIvoryPriceRatio: -0.003,
        },
        calculateEffects: function (self, game) {
          if (!game.getFeatureFlag("UNICORN_TEARS_CHALLENGE")) {
            for (var key in self.effects) {
              self.effects[key] = 0;
            }
            return;
          }
          if (self.active) {
            //Base challenge: Price ratio of ×1.2 determining added costs in the Bonfire tab.
            //Increasing challenge: +0.03 to the price ratio for each additional completion.
            //Diminishing returns starts after 23 completions
            //Price ratio exceeds ×2 after 28 completions
            //LDR limit is at a price ratio of ×2.5
            self.effects["bonfireTearsPriceRatioChallenge"] = game.getLimitedDR(
              1.2 + 0.03 * self.on,
              self.stackOptions["bonfireTearsPriceRatioChallenge"].LDRLimit,
            );
            //Increasing challenge: Multiplier to prices in the Science tab.
            self.effects["scienceTearsPricesChallenge"] = 0.25;
            //Increasing challenge: Multiplier to prices in the Workshop tab.
            self.effects["workshopTearsPricesChallenge"] = 0.01;
            self.effects["cathPollutionPerTearOvercapped"] = 3;
            //Base resource storage:
            self.effects["unicornsMax"] = 10;
            self.effects["tearsMax"] = 1;
            self.effects["alicornMax"] = 0.2;
            //Disable the reward:
            self.effects["zigguratIvoryPriceRatio"] = 0;
          } else {
            self.effects["bonfireTearsPriceRatioChallenge"] = 0;
            self.effects["scienceTearsPricesChallenge"] = 0;
            self.effects["workshopTearsPricesChallenge"] = 0;
            self.effects["cathPollutionPerTearOvercapped"] = 0;
            self.effects["unicornsMax"] = 0;
            self.effects["tearsMax"] = 0;
            self.effects["alicornMax"] = 0;
            //Enable the reward:
            self.effects["zigguratIvoryPriceRatio"] = -0.003;
          }
        },
        stackOptions: {
          bonfireTearsPriceRatioChallenge: { noStack: true, LDRLimit: 2.5 },
          scienceTearsPricesChallenge: { LDRLimit: 75 },
          workshopTearsPricesChallenge: { LDRLimit: 1 },
          cathPollutionPerTearOvercapped: { noStack: true },
          unicornsMax: { noStack: true },
          tearsMax: { noStack: true },
          alicornMax: { noStack: true },
          zigguratIvoryPriceRatio: { LDRLimit: 0.075 },
        },
        leviEnergyToUnlock: 25, //Used by the unlock condition logic
        /**
         * Calculate the total weight of all resources involved in the price of an item.
         * @param prices A prices object, which is an array where each element has the format: { name: "slab", val: 1000 }
         * @return A number.  It could be positive, negative, or infinite, but it will NOT be NaN.
         */
        sumPricesWeighted: function (prices) {
          var total = 0;
          var lineValue = 0;
          for (var i = 0; i < prices.length; i += 1) {
            lineValue = this._getResWeight(prices[i].name) * prices[i].val;
            //Indeterminate forms such as 0*Infinity could give us NaN here.
            //NaNs are contagious, so get rid of them ASAP.
            total += isNaN(lineValue) ? 0 : lineValue;
          }
          //Indeterminate forms such as Infinity-Infinity could give us NaN here.
          return isNaN(total) ? 0 : total;
        },
        //Helper function to look up a resource's weight value from a table:
        _getResWeight: function (resName) {
          if (typeof this.resWeights[resName] == "number") {
            return this.resWeights[resName];
          }
          return this.resWeights["default"];
        },
        resWeights: {
          //---Normal---//
          catnip: 0,
          wood: 0.5,
          minerals: 0.35,
          iron: 1,
          titanium: 200, //Starting in the titanium era, each new resource we unlock is vastly more weighty than the previous
          uranium: 150000,
          unobtainium: 1e6,
          antimatter: 1e10,
          starchart: 200,
          spice: 250,
          //---Craftables---//
          beam: 0.75,
          slab: 0.75,
          plate: 5,
          concrate: 25,
          gear: 20,
          alloy: 300,
          eludium: 1e8,
          ship: 1500,
          tanker: 150000,
          kerosene: 7000,
          parchment: 2,
          compedium: 20,
          blueprint: 50,
          thorium: 180000,
          //---Other---//
          unicorns: -Infinity, //Used to prevent a building that already costs this resource from having its price modified
          alicorn: -Infinity,
          tears: -Infinity,
          megalith: -Infinity,
          default: 10, //Used for any resource not explicitly specified
        },
        checkCompletionCondition: function (game) {
          return game.resPool.get("necrocorn").value >= 1;
        },
      },
      {
        name: "postApocalypse",
        label: $I("challendge.postApocalypse.label"),
        description: $I("challendge.postApocalypse.desc"),
        effectDesc: $I("challendge.postApocalypse.effect.desc"),
        flavor: $I("challendge.postApocalypse.flavor"),
        effects: {
          arrivalSlowdown: 0, //additive with pollution
          cryochamberSupport: 1,
        },
        calculateEffects: function (self, game) {
          if (self.active) {
            self.effects["arrivalSlowdown"] = 10;
            self.effects["cryochamberSupport"] = 1; //this is a quick fix for cryochamber cap when resetting into PA; does not make PA easier so it's ok
            game.bld.getBuildingExt("field").meta.priceRules = true;
          } else {
            self.effects["arrivalSlowdown"] = 0;
            self.effects["cryochamberSupport"] = 1;
            game.bld.getBuildingExt("field").meta.priceRules = undefined;
          }
        },
        findRuins: function (self, game) {},
        checkCompletionCondition: function (game) {
          return game.bld.cathPollution == 0;
        },
        actionOnCompletion: function (game) {
          game.bld.effectsBase["hutFakeBought"] = 0;
          game.bld.effectsBase["logHouseFakeBought"] = 0;
          game.bld.effectsBase["mansionFakeBought"] = 0; //in case of some laggy redshift
          game.bld.pollutionEffects["pollutionDissipationRatio"] = 1e-7; //putting it back to default at the end of the challenge is enough
          //policies unlocked ONLY after winning this challenge!
          //After the challenge is won player gets two options: make terraforming stations stronger; or get usedCryochamber ONCE.
          //In case of taking the cryochaimber, both policies become not unlocked and extraction policy becomes NOT researched
          game.science.getPolicy("terraformingInsight").unlocked = true; //policy which helpes to get more paragon this run
          game.science.getPolicy("cryochamberExtraction").unlocked = true; //single use policy; gets not researched after player gets the bonus
        },
      },
    ],

    game: null,

    resetState: function () {
      for (var i = 0; i < this.challenges.length; i++) {
        this.resetStateStackable(this.challenges[i]);
      }
      this.currentChallenge = null;
      this.reserves.resetState();
    },

    /**
     * The parent class's resetStateStackable, defined in core.js, is designed for buildings.
     * Challenges are so fundamentally different that I felt it was best to write custom logic for them.
     * That way, if someone decides to call this function, it'll have well-defined behavior.
     * @param challenge The Challenge whose state will be reset to default values.
     * @return Nothing
     */
    resetStateStackable: function (challenge) {
      challenge.unlocked = Boolean(challenge.defaultUnlocked);
      challenge.pending = false;
      challenge.active = false;
      challenge.researched = false;
      challenge.on = 0;
    },

    save: function (saveData) {
      saveData.challenges = {
        challenges: this.filterMetadata(this.challenges, [
          "name",
          "researched", //deprecated
          "on",
          "unlocked",
          "active", //if currently active or not
        ]),
      };
      var kittens = [];
      for (var i in this.game.challenges.reserves.reserveKittens) {
        var _kitten = this.game.challenges.reserves.reserveKittens[i].save(
          this.game.opts.compressSaveFile,
          this.game.village.jobNames,
        );
        kittens.push(_kitten);
      }
      saveData.challenges.reserves = this.reserves.getSaveData();
    },

    load: function (saveData) {
      if (!saveData.challenges) {
        return;
      }

      this.loadMetadata(
        this.challenges,
        saveData.challenges.challenges,
        "challenges",
      );

      //legacy saves compatibility mode
      var currentChallenge = saveData.challenges.currentChallenge;
      if (currentChallenge) {
        this.getChallenge(currentChallenge).active = true;
      }

      for (var i = 0; i < this.challenges.length; i++) {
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
        var kittens = saveData.challenges.reserves.reserveKittens;

        var reserveKittens = [];

        for (var i = kittens.length - 1; i >= 0; i--) {
          var kitten = kittens[i];

          var newKitten = new com.nuclearunicorn.game.village.Kitten();
          newKitten.load(kitten, this.game.village.jobNames);
          reserveKittens.unshift(newKitten);
        }
        this.game.challenges.reserves.reserveKittens = reserveKittens;
        this.game.challenges.reserves.reserveResources =
          saveData.challenges.reserves.reserveResources;
        this.game.challenges.reserves.reserveCryochambers =
          saveData.challenges.reserves.reserveCryochambers || kittens.length;
      }
    },

    update: function () {
      //Disable challenge if the feature flag for it is disabled
      if (!this.game.getFeatureFlag("UNICORN_TEARS_CHALLENGE")) {
        var chall = this.getChallenge("unicornTears");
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
      for (var i = 0; i < this.challenges.length; i++) {
        if (
          this.challenges[i].active &&
          this.challenges[i].checkCompletionCondition &&
          this.challenges[i].checkCompletionCondition(this.game)
        ) {
          this.researchChallenge(this.challenges[i].name);
        }
      }
    },

    getChallenge: function (name) {
      return this.getMeta(name, this.challenges);
    },
    anyChallengeActive: function () {
      var challengeActive = false;
      for (var i in this.challenges) {
        if (this.isActive(this.challenges[i].name)) {
          challengeActive = true;
        }
      }
      return challengeActive;
    },
    /*
		returns true if challenge currently in progress
	*/
    isActive: function (name) {
      return !!this.getChallenge(name).active;
    },
    /**
     * Returns the number of Challenges currently marked as pending.
     */
    getCountPending: function () {
      var count = 0;
      this.challenges.forEach(function (challenge) {
        count += challenge.pending ? 1 : 0;
      });
      return count;
    },
    /**
     * Returns the total number of Challenge completions.
     */
    getCountCompletions: function () {
      var total = 0;
      for (var i = 0; i < this.challenges.length; i += 1) {
        total += this.challenges[i].on;
      }
      return total;
    },
    /**
     * Returns the number of different Challenges completed.
     */
    getCountUniqueCompletions: function () {
      var total = 0;
      for (var i = 0; i < this.challenges.length; i += 1) {
        total += 1 * this.challenges[i].researched;
      }
      return total;
    },

    researchChallenge: function (challenge) {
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
    },
    onRunReset: function () {
      for (var i = 0; i < this.challenges.length; i++) {
        if (
          this.challenges[i].active &&
          this.challenges[i].checkCompletionConditionOnReset &&
          this.challenges[i].checkCompletionConditionOnReset(this.game)
        ) {
          this.researchChallenge(this.challenges[i].name);
        }
      }
    },
    /**
     * Apply challenges marked by player as pending
     *
     * @param {boolean} isIronWillPending `true` if we try to apply pending ironWill challenge
     */
    applyPending: function (isIronWillPending) {
      var game = this.game;
      var winterAndPA =
        game.challenges.getChallenge("postApocalypse").pending &&
        game.challenges.getChallenge("winterIsComing").pending &&
        !isIronWillPending &&
        game.time.getVSU("cryochambers").val;
      var WPA_warning = $I(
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
    },
  },
);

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

class ChallengeBtnController
  extends com.nuclearunicorn.game.ui.BuildingBtnController
{
  initModel(options) {
    const model = super.initModel(options);
    // When the player holds the SHIFT key, it'll multiply
    // Challenge effects by number of times completed.
    model.multiplyEffects = true;
    return model;
  }

  getMetadata(model) {
    if (!model.metaCached) {
      model.metaCached = this.game.challenges.getChallenge(model.options.id);
    }
    return model.metaCached;
  }

  getDescription(model) {
    if (model.metadata.name == "ironWill") {
      // Show the "your game will be reset" bit for Iron Will only
      const msgChronosphere =
        this.game.bld.get("chronosphere").val > 0
          ? $I("challendge.btn.chronosphere.with.ironWill.desc")
          : "";
      return (
        super.getDescription(model) +
        $I("challendge.btn.desc", [model.metadata.effectDesc, msgChronosphere])
      );
    }
    return (
      super.getDescription(model) +
      $I("challendge.btn.desc.new", [model.metadata.effectDesc])
    );
  }

  getName(model) {
    const meta = model.metadata;
    let name = meta.label;

    const label =
      '<div class="label"><span class="label-content">' +
      meta.label +
      "</span></div>";

    if (meta.active || meta.name == this.game.challenges.active) {
      name = $I("challendge.btn.name.current", [label]);
    } else if (meta.researched) {
      name = $I("challendge.btn.name.complete", [label]);
    }
    if (meta.pending) {
      name += "<div>(" + $I("challendge.pending") + ")</div>";
    }
    if (meta.on) {
      name += "<div>(" + meta.on + ")</div>";
    }
    return name;
  }

  getPrices(model) {
    // Create a new array to keep original values
    return $.extend(true, [], model.metadata.prices);
  }

  buyItem(model, _event) {
    this.togglePending(model);
    return {
      itemBought: true,
      // It costs no resources to gather catnip, so we can't fail to buy it
      reason: "item-is-free",
    };
  }

  togglePending(model) {
    if (model.metadata.name == "ironWill") {
      this.game.challenges.applyPending(true /*isIronWillPending*/);
      return;
    }
    model.metadata.pending = !model.metadata.pending;
  }

  updateVisible(model) {
    model.visible = model.metadata.unlocked;
  }

  updateEnabled(model) {
    model.enabled = true;
  }
}

registerClass("classes.ui.ChallengeBtnController", ChallengeBtnController);

class ChallengesTab extends com.nuclearunicorn.game.ui.tab {
  render(container) {
    // The React panels key their collapse state in challenges.panelData by
    // the i18n'd titles used in WChallengesTab; the entries must exist by
    // render time, so the classic renderer seeds them here.
    // TODO: key panelData by stable ids instead of i18n'd display strings —
    // a label change orphans the collapse state and desyncs the seeder.
    const panelData = this.game.challenges.panelData;
    const panelIds = [
      $I("challendge.panel.label"),
      $I("challendge.reserves.panel.label"),
    ];
    for (const challenge of this.game.challenges.challenges) {
      panelIds.push($I("challendge.effects.panel.label", [challenge.label]));
    }
    for (const panelId of panelIds) {
      if (!panelData[panelId]) {
        panelData[panelId] = { collapsed: false };
      }
    }
    createRoot(container).render($r(WChallengesTab, { game: this.game }));
  }
}

registerClass("classes.tab.ChallengesTab", ChallengesTab);
