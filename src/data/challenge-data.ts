import type { RowState } from "./row-state";

type ChallengeState = RowState<
  Challenge,
  "stackOptions" | "getTradeBonusEffect" | "_getResWeight" | "resWeights"
>;

interface ChallengeDef extends Challenge {
  calculateEffects?(self: ChallengeState, game: GamePage): void;
  updateTradeKnowledgeRatio?(self: ChallengeState, game: GamePage): void;
  sumPricesWeighted?(this: ChallengeState, prices: ResourcePrice[]): number;
  _getResWeight?(this: ChallengeState, resName: string): number;
}

class ChallengeData {
  static createChallenges(): ChallengeDef[] {
    return [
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
        calculateEffects: function (self, _game) {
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
                self.stackOptions["kittenLaziness"].LDRLimit as number,
              );
          } else {
            self.effects["masterSkillMultiplier"] = 0.2;
            self.effects["kittenLaziness"] = 0;
          }
        },
        checkCompletionCondition: function (game) {
          return (game.bld.get("aiCore").val as number) > 0;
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
        calculateEffects: function (self, _game) {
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
            (game.bld.get("pasture").val as number) > 0 &&
            game.bld.get("pasture").stage == 1 &&
            (game.bld.get("aqueduct").val as number) > 0 &&
            game.bld.get("aqueduct").stage == 1 &&
            (game.bld.get("steamworks").val as number) > 0 &&
            (game.bld.get("magneto").val as number) > 0 &&
            (game.bld.get("reactor").val as number) > 0 &&
            (game.space.getBuilding("sattelite").val as number) > 0 &&
            game.workshop.get("solarSatellites").researched &&
            (game.space.getBuilding("sunlifter").val as number) > 0 &&
            (game.space.getBuilding("tectonic").val as number) > 0 &&
            (game.space.getBuilding("hrHarvester").val as number) > 0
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
        calculateEffects: function (self, _game) {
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
            (game.time.getVSU("cryochambers").on as number) > 0 ||
            (game.bld.get("stasisPod").on as number) > 0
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
        calculateEffects: function (self, _game) {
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
          publish("challenges/challengeChanged", self.name);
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
          publish("challenges/challengeChanged", self.name);
        },
        checkCompletionCondition: function (game) {
          return (
            (game.space.getBuilding("spaceBeacon").val as number) >
            (game.challenges.getChallenge("blackSky").on || 0)
          );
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
          publish("challenges/challengeChanged", self.name);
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
        reserveDelay: true,
        getTradeBonusEffect: function (game) {
          const self = game.challenges.getChallenge("pacifism");
          if (!self.on || game.challenges.isActive("pacifism")) {
            return 0;
          }
          const tradepost = game.bld.getBuildingExt("tradepost").meta;
          const tradeKnowledge = game.getEffect("tradeKnowledge");
          const tradepostLimit =
            (7 + tradeKnowledge * 3) * (0.99 + tradeKnowledge * 0.01);
          const tradepostRatioLimit = game.getLimitedDR(
            0.099 + tradeKnowledge * 0.0075,
            0.25,
          );
          return (
            (tradepost.effects as Record<string, number>)["tradeRatio"] *
            Math.min(
              tradepostLimit,
              (tradepost.val as number) * tradepostRatioLimit,
            )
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
            for (const key in self.effects) {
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
              self.stackOptions["bonfireTearsPriceRatioChallenge"]
                .LDRLimit as number,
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
          let total = 0;
          let lineValue = 0;
          for (let i = 0; i < prices.length; i += 1) {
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
        findRuins: function (_self, _game) {},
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
    ];
  }
}

window.ChallengeData = ChallengeData;

export default ChallengeData;
