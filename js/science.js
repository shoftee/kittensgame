// @ts-check
/**
 * Weird cat science
 */
class ScienceManager extends com.nuclearunicorn.core.TabManager {
  constructor(game) {
    super();

    this.hideResearched = false;
    this.policyToggleBlocked = false;
    this.policyToggleResearched = false;

    //list of technologies
    this.techs = /** @type {Tech[]} */ ([
      {
        name: "calendar",
        unlocks: {
          tabs: ["time"],
          tech: ["agriculture"],
        },
      },
      {
        name: "agriculture",
        unlocks: {
          buildings: ["barn"],
          jobs: ["farmer"],
          tech: ["mining", "archery"],
          tabs: ["queue"],
        },
      },
      {
        name: "archery",
        unlocks: {
          buildings: ["zebraOutpost", "zebraWorkshop", "zebraForge"],
          jobs: ["hunter"],
          tech: ["animal"],
        },
      },
      {
        name: "mining",
        unlocks: {
          buildings: ["mine", "workshop"],
          tech: ["metal"],
          upgrades: ["bolas"],
        },
      },
      {
        name: "metal",
        unlocks: {
          buildings: ["smelter"],
          upgrades: ["huntingArmor", "prospecting"],
        },
      },
      {
        name: "animal",
        unlocks: {
          buildings: ["pasture", "unicornPasture"],
          tech: ["civil", "math", "construction"],
          //crafts: ["leather"]
        },
      },
      {
        /*==============	NOT USED ANYMORE   ============*/
        name: "brewery",
      },
      //--------------------------------------------------
      {
        name: "civil",
        unlocks: {
          tech: ["currency"], //currency
        },
      },
      {
        name: "math",
        unlocks: {
          tabs: ["stats"],
          buildings: ["academy"],
          upgrades: ["celestialMechanics"],
        },
      },
      {
        name: "construction",
        effects: {
          queueCap: 1,
        },
        unlocks: {
          buildings: ["logHouse", "warehouse", "lumberMill", "ziggurat"],
          tech: ["engineering"],
          upgrades: ["compositeBow", "advancedRefinement", "reinforcedSaw"],
        },
      },
      {
        name: "engineering",
        unlocks: {
          buildings: ["aqueduct"],
          tech: ["writing"],
          policies: ["stripMining", "clearCutting", "environmentalism"],
        },
      },
      {
        name: "currency",
        unlocks: {
          buildings: ["tradepost"],
          policies: ["diplomacy", "isolationism"],
          upgrades: ["goldOre"],
        },
      },
      {
        name: "writing",
        unlocks: {
          buildings: ["amphitheatre"],
          tech: ["philosophy", "machinery", "steel"],
          policies: ["liberty", "tradition"],
          upgrades: ["register"],
          crafts: ["parchment"],
        },
      },
      {
        name: "philosophy",
        unlocks: {
          buildings: ["temple"],
          tech: ["theology"],
          policies: ["stoicism", "epicurianism"],
          crafts: ["compedium"],
        },
      },
      {
        name: "machinery",
        unlocks: {
          buildings: ["steamworks"],
          upgrades: ["printingPress", "factoryAutomation", "crossbow"],
        },
      },
      {
        name: "steel",
        unlocks: {
          upgrades: [
            "deepMining",
            "coalFurnace",
            "combustionEngine",
            "reinforcedWarehouses",
            "steelAxe",
            "steelArmor",
          ],
          crafts: ["steel"],
        },
      },
      {
        name: "theology",
        unlocks: {
          jobs: ["priest"],
          tech: ["astronomy", "cryptotheology"],
        },
        upgrades: {
          buildings: ["temple"],
        },
      },
      {
        name: "astronomy",
        unlocks: {
          buildings: ["observatory"],
          tech: ["navigation"],
          policies: [
            "knowledgeSharing",
            "culturalExchange",
            "bigStickPolicy",
            "cityOnAHill",
          ],
        },
      },
      {
        name: "navigation",
        unlocks: {
          buildings: ["harbor"],
          tech: ["physics", "archeology", "architecture"],
          upgrades: [
            "caravanserai",
            "cargoShips",
            "astrolabe",
            "titaniumMirrors",
            "titaniumAxe",
          ],
          crafts: ["ship"],
        },
      },
      {
        name: "architecture",
        unlocks: {
          buildings: ["mansion", "mint"],
          tech: ["acoustics"],
        },
      },
      {
        name: "physics",
        unlocks: {
          tech: ["chemistry", "electricity", "metaphysics"],
          upgrades: ["pneumaticPress", "pyrolysis", "steelSaw"],
          crafts: ["blueprint"],
        },
      },
      {
        name: "metaphysics",
      },
      {
        name: "chemistry",
        unlocks: {
          buildings: ["calciner", "oilWell"],
          upgrades: ["alloyAxe", "alloyArmor", "alloyWarehouses", "alloyBarns"],
          crafts: ["alloy"],
        },
      },
      {
        name: "acoustics",
        unlocks: {
          buildings: ["chapel"],
          tech: ["drama"],
        },
      },
      {
        name: "drama",
        unlocks: {
          buildings: ["brewery"],
        },
      },
      {
        name: "archeology",
        unlocks: {
          buildings: ["quarry"],
          jobs: ["geologist"],
          tech: ["biology"],
          upgrades: ["geodesy"],
          zebraUpgrades: ["minerologyDepartment"],
        },
      },
      {
        name: "electricity",
        unlocks: {
          buildings: ["magneto"],
          tech: ["industrialization"],
        },
      },
      {
        name: "biology",
        unlocks: {
          buildings: ["biolab"],
          crafts: ["plastic"],
          upgrades: ["petri"],
          tech: ["biochemistry"],
        },
      },
      {
        name: "biochemistry",
        unlocks: {
          tech: ["genetics"],
          upgrades: ["biofuel"],
        },
      },
      {
        name: "genetics",
        unlocks: {
          upgrades: ["unicornSelection", "gmo"],
        },
      },
      {
        name: "industrialization",
        unlocks: {
          tech: ["mechanization", "metalurgy", "combustion"],
          upgrades: ["barges", "advancedAutomation", "logistics"],
          policies: ["sustainability", "fullIndustrialization"],
        },
      },
      {
        name: "mechanization",
        unlocks: {
          buildings: ["factory"],
          jobs: ["engineer"],
          tech: ["electronics"],
          upgrades: ["pumpjack", "strenghtenBuild"],
          crafts: ["concrate"],
        },
      },
      {
        name: "metalurgy",
        unlocks: {
          upgrades: ["electrolyticSmelting", "oxidation", "miningDrill"],
        },
      },
      {
        name: "combustion",
        unlocks: {
          tech: ["ecology"],
          upgrades: ["offsetPress", "fuelInjectors", "oilRefinery"],
        },
      },
      {
        name: "ecology",
        unlocks: {
          stages: [{ bld: "pasture", stage: 1 }], // Solar Farm
          policies: ["conservation", "openWoodlands"],
          upgrades: ["carbonSequestration"],
        },
        upgrades: {
          buildings: ["mine", "quarry"],
        },
      },
      {
        name: "electronics",
        unlocks: {
          stages: [
            { bld: "library", stage: 1 }, // Data Center
            { bld: "amphitheatre", stage: 1 }, // Broadcast Tower
          ],
          tech: ["nuclearFission", "rocketry", "robotics"],
          crafts: ["microchip"],
          upgrades: [
            "cadSystems",
            "refrigeration",
            "seti",
            "factoryLogistics",
            "factoryOptimization",
            "internet",
          ],
        },
      },
      {
        name: "robotics",
        unlocks: {
          stages: [{ bld: "aqueduct", stage: 1 }], // Hydro Plant
          tech: ["ai"],
          upgrades: [
            "steelPlants",
            "rotaryKiln",
            "assistance",
            "factoryRobotics",
          ],
          crafts: ["tanker"],
        },
      },
      {
        name: "ai",
        unlocks: {
          buildings: ["aiCore"],
          tech: ["quantumCryptography"],
          upgrades: ["neuralNetworks", "aiEngineers", "machineLearning"],
        },
      },
      {
        name: "quantumCryptography",
        unlocks: {
          tech: ["blackchain"],
        },
      },
      {
        name: "blackchain",
        unlocks: {
          upgrades: ["invisibleBlackHand"],
        },
      },
      {
        name: "nuclearFission",
        unlocks: {
          buildings: ["reactor"],
          tech: ["nanotechnology", "particlePhysics"],
          upgrades: ["reactorVessel", "nuclearSmelters"],
        },
      },
      {
        name: "rocketry",
        unlocks: {
          tabs: ["space"],
          tech: ["sattelites", "oilProcessing"],
          upgrades: ["oilDistillation"],
        },
        upgrades: {
          planet: ["cath"],
        },
      },
      {
        name: "oilProcessing",
        unlocks: {
          upgrades: ["factoryProcessing"],
          crafts: ["kerosene"],
        },
      },
      {
        name: "sattelites",
        unlocks: {
          tech: ["orbitalEngineering"],
          upgrades: [
            "photolithography",
            "orbitalGeodesy",
            "uplink",
            "thinFilm",
          ],
          policies: ["outerSpaceTreaty", "militarizeSpace"],
        },
      },
      {
        name: "orbitalEngineering",
        unlocks: {
          tech: ["exogeology", "thorium"],
          upgrades: [
            "hubbleTelescope",
            "satelliteRadio",
            "astrophysicists",
            "solarSatellites",
            "spaceEngineers",
            "starlink",
          ],
        },
      },
      {
        name: "thorium",
        unlocks: {
          upgrades: ["thoriumReactors", "thoriumEngine", "qdot"],
          crafts: ["thorium"],
        },
      },
      {
        name: "exogeology",
        unlocks: {
          tech: ["advExogeology"],
          upgrades: [
            "unobtainiumReflectors",
            "unobtainiumHuts",
            "unobtainiumDrill",
            "hydroPlantTurbines",
            "storageBunkers",
          ],
        },
      },
      {
        name: "advExogeology",
        unlocks: {
          upgrades: [
            "eludiumCracker",
            "eludiumReflectors",
            "eludiumHuts",
            "mWReactor",
            "freightfulExchange" /*, "eludiumDrill"*/,
          ],
          crafts: ["eludium"],
          stages: [{ bld: "warehouse", stage: 1 }],
        },
      },
      {
        name: "nanotechnology",
        unlocks: {
          tech: ["superconductors"],
          upgrades: [
            "augumentation",
            "nanosuits",
            "photovoltaic",
            "fluidizedReactors",
          ],
        },
      },
      {
        name: "superconductors",
        unlocks: {
          tech: ["antimatter"],
          upgrades: ["coldFusion", "spaceManufacturing", "cryocomputing"],
        },
      },
      {
        name: "antimatter",
        unlocks: {
          tech: ["terraformation"],
          upgrades: ["amReactors", "amBases", "amDrive", "amFission"],
        },
      },
      {
        name: "terraformation",
        unlocks: {
          tech: ["hydroponics"],
        },
      },
      {
        name: "hydroponics",
        unlocks: {
          tech: ["exogeophysics"],
        },
      },
      {
        name: "exogeophysics",
      },
      {
        name: "particlePhysics",
        unlocks: {
          buildings: ["accelerator"],
          tech: ["chronophysics", "dimensionalPhysics"],
          upgrades: ["enrichedUranium", "railgun"],
        },
      },
      {
        name: "dimensionalPhysics",
        unlocks: {
          upgrades: ["energyRifts", "lhc", "transportSuperposition"],
          // tech: ["artificialGravity"] -- see SPACE_EXPL feature flag
        },
      },
      {
        name: "artificialGravity",
        unlocks: {
          upgrades: ["spiceNavigation", "longRangeSpaceships"],
        },
      },
      {
        name: "chronophysics",
        unlocks: {
          buildings: ["chronosphere", "stasisPod"],
          tech: ["tachyonTheory"],
          upgrades: ["stasisChambers", "fluxCondensator"],
        },
      },
      {
        name: "tachyonTheory",
        unlocks: {
          tech: ["voidSpace"],
          upgrades: ["tachyonAccelerators", "chronoforge", "chronoEngineers"],
        },
      },
      {
        name: "cryptotheology",
        unlocks: {
          upgrades: ["relicStation"],
        },
        handler: function (game) {
          game.time.queue.unlockQueueSource("transcendenceUpgrades");
        },
      },
      {
        name: "voidSpace",
        unlocks: {
          tech: ["paradoxalKnowledge"],
          upgrades: ["voidAspiration"],
          voidSpace: ["cryochambers"],
          challenges: ["atheism"],
        },
        handler: function (game) {
          //This function is called at the time this tech is researched.
          //It's also called during the game-load process, but only if this tech is already researched.
          game.time.queue.unlockQueueSource("voidSpace");
        },
      },
      {
        name: "paradoxalKnowledge",
        unlocks: {
          upgrades: ["distorsion"],
          chronoforge: ["ressourceRetrieval"],
          voidSpace: ["chronocontrol", "voidResonator"],
        },
      },
    ]);

    /**
     * If policy is blocked, it means some conflicting policy was researched first
     * Once policy is blocked, there is no way to unlock it other than reset
     */
    this.policies = /** @type {Policy[]} */ ([
      {
        name: "liberty",
        effects: {
          maxKittens: 0,
          happinessKittenProductionRatio: 0.1,
        },
        unlocked: false,
        blocked: false,
        blocks: ["tradition"],
        unlocks: {
          policies: ["authocracy", "republic"],
        },
        calculateEffects: function (self, game) {
          self.effects["maxKittens"] = game.ironWill ? 0 : 1;
        },
      },
      {
        name: "tradition",
        effects: {
          cultureFromManuscripts: 1,
          manuscriptParchmentCost: -5, //visual,
          manuscriptCultureCost: -100, //just for the players
        },
        unlocked: false,
        blocked: false,
        blocks: ["liberty"],
        unlocks: {
          policies: ["authocracy", "monarchy"],
        },
      },
      //----------------	classical age --------------------
      {
        name: "monarchy",
        effects: {
          goldPolicyRatio: -0.1,
        },
        unlocked: false,
        upgrades: {
          buildings: ["factory"],
        },
        blocked: false,
        blocks: ["authocracy", "republic", "communism"],
        unlocks: {
          policies: ["liberalism", "fascism"],
        },
      },
      {
        name: "authocracy",
        effects: {
          rankLeaderBonusConversion: 0,
        },
        unlocked: false,
        blocked: false,
        blocks: ["monarchy", "republic", "liberalism"],
        calculateEffects: function (self, game) {
          let uncappedHousing = 0;
          const populationGroup = BuildingData.getGroups(game).find(
            (group) => group.name == "population",
          );
          for (let k = 0; k < populationGroup.buildings.length; k++) {
            const building = game.bld.getBuildingExt(
              populationGroup.buildings[k],
            );
            if (
              !game.resPool.isStorageLimited(
                game.bld.getPrices(building.meta.name),
              )
            ) {
              uncappedHousing += 1;
              building.meta.almostLimited =
                self.researched &&
                game.resPool.isStorageLimited(
                  game.bld.getPrices(building.meta.name, 1),
                );
            } else {
              building.meta.almostLimited = false;
            }
          }
          self.effects["rankLeaderBonusConversion"] = 0.004 * uncappedHousing;
        },
        unlocks: {
          policies: ["communism", "fascism", "socialism"],
        },
      },
      {
        name: "republic",
        effects: {
          boostFromLeader: 0.01,
        },
        unlocked: false,
        blocked: false,
        blocks: ["monarchy", "authocracy", "fascism"],
        unlocks: {
          policies: ["liberalism", "communism", "socialism"],
        },
      },
      //----------------	meme --------------------
      {
        name: "socialism",
        unlocked: false,
        blocked: false,
        blocks: [],
        effects: {}, //Empty on purpose; this is a meme policy!
        calculateEffects: function (self, game) {
          /** @type {Record<string, number>} */
          const effects = {};
          if (game.science.getPolicy("scientificCommunism").researched) {
            const SCIENTIFIC_COMMUNISM_RATIO = 1.25;
            for (const key in effects) {
              effects[key] *= SCIENTIFIC_COMMUNISM_RATIO;
            }
          }
          self.effects = effects;
        },
        unlocks: {
          policies: ["scientificCommunism"],
        },
      },
      {
        name: "scientificCommunism",
        unlocked: false,
        evaluateLocks: function (game) {
          //Secret policy that's only available if you never had more than 1 Workshop & never had any Factories.
          return (
            game.bld.get("workshop").val < 2 &&
            game.bld.get("factory").val < 1 &&
            game.science.getPolicy("socialism").researched
          );
        },
        blocked: false,
        blocks: [],
        upgrades: {
          policies: ["socialism"],
        },
      },
      //----------------	industrial age --------------------
      {
        name: "liberalism",
        effects: {
          goldCostReduction: 0.2,
          globalRelationsBonus: 10,
        },
        unlocked: false,
        blocked: false,
        blocks: ["communism", "fascism"],
        evaluateLocks: function (game) {
          return (
            (game.science.getPolicy("monarchy").researched ||
              game.science.getPolicy("republic").researched) &&
            game.bld.getBuildingExt("factory").meta.val > 0
          );
        },
      },
      {
        name: "communism",
        effects: {
          factoryCostReduction: 0.3,
          coalPolicyRatio: 0.25,
          ironPolicyRatio: 0.25,
          titaniumPolicyRatio: 0.25,
        },
        unlocked: false,
        blocked: false,
        blocks: ["liberalism", "fascism"],
        evaluateLocks: function (game) {
          return (
            (game.science.getPolicy("republic").researched ||
              game.science.getPolicy("authocracy").researched) &&
            game.bld.getBuildingExt("factory").meta.val > 0
          );
        },
      },
      {
        name: "fascism",
        effects: {
          logHouseCostReduction: 0.5,
        },
        unlocked: false,
        blocked: false,
        blocks: ["liberalism", "communism"],
        evaluateLocks: function (game) {
          return (
            (game.science.getPolicy("monarchy").researched ||
              game.science.getPolicy("authocracy").researched) &&
            game.bld.getBuildingExt("factory").meta.val > 0
          );
        },
      },
      //----------------	information age --------------------
      {
        name: "technocracy",
        effects: {
          technocracyScienceCap: 0.2,
          antimatterPolicyRatio: 0.0625,
          queueCapRatio: 0.2,
        },
        unlocked: false,
        blocked: false,
        blocks: ["theocracy", "expansionism"],
      },
      {
        name: "theocracy",
        effects: {
          faithPolicyRatio: 0.2,
        },
        unlocked: false,
        blocked: false,
        requiredLeaderJob: "priest",
        blocks: ["technocracy", "expansionism"],
      },
      {
        name: "expansionism",
        effects: {
          unobtainiumPolicyRatio: 0.15,
        },
        unlocked: false,
        blocked: false,
        blocks: ["technocracy", "theocracy"],
      },
      //----------------	tier 5 age --------------------
      {
        name: "transkittenism",
        effects: {
          aiCoreProductivness: 1,
          aiCoreUpgradeBonus: 0.1,
        },
        unlocked: false,
        blocked: false,
        blocks: ["necrocracy", "radicalXenophobia"],
        upgrades: {
          buildings: ["library"],
          spaceBuilding: ["moonBase"],
        },
      },
      {
        name: "necrocracy",
        effects: {
          blsProductionBonus: 0.001,
          leviathansEnergyModifier: 0.05,
        },
        unlocked: false,
        blocked: false,
        blocks: ["transkittenism", "radicalXenophobia"],
      },
      {
        name: "radicalXenophobia",
        effects: {
          mausoleumBonus: 1,
          pactsAvailable: 5,
        },
        upgrades: {
          transcendenceUpgrades: ["mausoleum"],
          policies: ["feedingFrenzy"],
        },
        calculateEffects: function (self, game) {
          self.effects["pactsAvailable"] = 5;
          if (
            game.religion.getPact("fractured").on >= 1 ||
            !game.getFeatureFlag("MAUSOLEUM_PACTS")
          ) {
            self.effects["pactsAvailable"] = 0;
          }
          game.updateCaches();
        },
        unlocks: {
          pacts: [
            "pactOfCleansing",
            "pactOfDestruction",
            "pactOfExtermination",
            "pactOfPurity",
            "pactOfChronicler",
            "pactOfArcane",
          ],
        },
        unlocked: false,
        blocked: false,
        blocks: ["transkittenism", "necrocracy"],
      },
      //----------------    Foreign Policy --------------------
      {
        name: "diplomacy",
        effects: {
          tradeCatpowerDiscount: 5,
        },
        unlocked: false,
        unlocks: {
          policies: ["knowledgeSharing", "culturalExchange"],
        },
        blocked: false,
        blocks: ["isolationism"],
      },
      {
        name: "isolationism",
        effects: {
          tradeGoldDiscount: 1,
        },
        unlocked: false,
        unlocks: {
          policies: ["bigStickPolicy", "cityOnAHill"],
        },
        blocked: false,
        blocks: ["diplomacy"],
      },
      {
        name: "zebraRelationsAppeasement",
        effects: {
          goldPolicyRatio: -0.05,
          zebraRelationModifier: 15,
        },
        unlocked: false,
        blocked: false,
        blocks: ["zebraRelationsBellicosity"],
      },
      {
        name: "zebraRelationsBellicosity",
        effects: {
          nonZebraRelationModifier: 5,
          zebraRelationModifier: -10,
        },
        unlocked: false,
        blocked: false,
        blocks: ["zebraRelationsAppeasement"],
      },
      {
        name: "knowledgeSharing",
        effects: {
          sciencePolicyRatio: 0.05,
        },
        unlocked: false,
        blocked: false,
        blocks: ["culturalExchange"],
        evaluateLocks: function (game) {
          return (
            game.science.getPolicy("diplomacy").researched &&
            game.science.get("astronomy").researched
          );
        },
      },
      {
        name: "culturalExchange",
        effects: {
          culturePolicyRatio: 0.05,
        },
        unlocked: false,
        blocked: false,
        blocks: ["knowledgeSharing"],
        evaluateLocks: function (game) {
          return (
            game.science.getPolicy("diplomacy").researched &&
            game.science.get("astronomy").researched
          );
        },
      },
      {
        name: "bigStickPolicy",
        effects: {
          embassyCostReduction: 0.15,
        },
        unlocked: false,
        blocked: false,
        blocks: ["cityOnAHill"],
        evaluateLocks: function (game) {
          return (
            game.science.getPolicy("isolationism").researched &&
            game.science.get("astronomy").researched &&
            !game.challenges.isActive("pacifism")
          );
        },
      },
      {
        name: "cityOnAHill",
        effects: {
          onAHillCultureCap: 0.05,
        },
        unlocked: false,
        blocked: false,
        blocks: ["bigStickPolicy"],
        evaluateLocks: function (game) {
          return (
            game.science.getPolicy("isolationism").researched &&
            game.science.get("astronomy").researched
          );
        },
      },
      {
        name: "outerSpaceTreaty",
        effects: {
          globalRelationsBonus: 10,
        },
        unlocked: false,
        blocked: false,
        blocks: ["militarizeSpace"],
        evaluateLocks: function (game) {
          return game.space.getBuilding("sattelite").val > 0;
        },
      },
      {
        name: "militarizeSpace",
        effects: {
          satelliteSynergyBonus: 0.1,
        },
        unlocked: false,
        upgrades: {
          spaceBuilding: ["sattelite"],
          buildings: ["observatory"],
        },
        blocked: false,
        blocks: ["outerSpaceTreaty"],
        evaluateLocks: function (game) {
          return (
            game.space.getBuilding("sattelite").val > 0 &&
            !game.challenges.isActive("pacifism")
          );
        },
      },
      {
        name: "lizardRelationsEcologists",
        effects: {
          cathPollutionRatio: -0.05,
          solarFarmRatio: 0,
          hydroPlantRatio: 0,
        },
        unlocked: false,
        blocked: false,
        isRelation: true,
        blocks: ["lizardRelationsPriests", "lizardRelationsDiplomats"],
        upgrades: {
          buildings: ["magneto"],
        },
        /*calculateEffects: function(self,game){
			var cathPollution = Math.floor(game.bld.cathPollution);
			if (cathPollution < 0.5e9) {
				var boostRatio = Math.round(((0.5e9 - cathPollution) * 2 / 0.5e10) * 1e2) / 1e2;
				self.effects["solarFarmRatio"] = boostRatio;
				self.effects["hydroPlantRatio"] = boostRatio;
			} else {
				self.effects["solarFarmRatio"] = 0;
				self.effects["hydroPlantRatio"] = 0;
			}
			game.upgrade({buildings: ["pasture", "aqueduct"]});
			
		},*/
        evaluateLocks: function (game) {
          return game.science.checkRelation("lizards", 20);
        },
      },
      {
        name: "lizardRelationsPriests",
        effects: {
          cultureFromManuscripts: -0.25,
          faithFromManuscripts: 1,
        },
        unlocked: false,
        blocked: false,
        isRelation: true,
        blocks: ["lizardRelationsEcologists", "lizardRelationsDiplomats"],
        calculateEffects: function (self, game) {
          game.science.unlockRelations(); //Hack: Check relations by being upgraded by diplomacy and on load
        },
        evaluateLocks: function (game) {
          return game.science.checkRelation("lizards", 20);
        },
      },
      {
        name: "lizardRelationsDiplomats",
        effects: {
          neutralRaceEmbassyStanding: 0.001,
        },
        unlocked: false,
        blocked: false,
        isRelation: true,
        blocks: ["lizardRelationsEcologists", "lizardRelationsPriests"],
        evaluateLocks: function (game) {
          return game.science.checkRelation("lizards", 20);
        },
      },
      {
        name: "sharkRelationsScribes",
        //effects: see DiplomacyManager#updateSharkScribes
        unlocked: false,
        blocked: false,
        isRelation: true,
        blocks: ["sharkRelationsMerchants", "sharkRelationsBotanists"],
        evaluateLocks: function (game) {
          return game.science.checkRelation("sharks", 20);
        },
      },
      {
        name: "sharkRelationsMerchants",
        //effects: {}, //See DiplomacyManager#calculateTradeBonusFromPolicies
        lastCalculatedBonus: -1,
        unlocked: false,
        blocked: false,
        isRelation: true,
        blocks: ["sharkRelationsScribes", "sharkRelationsBotanists"],
        evaluateLocks: function (game) {
          return game.science.checkRelation("sharks", 20);
        },
      },
      {
        name: "sharkRelationsBotanists",
        effects: {
          refinePolicyRatio: 0.25,
          biolabEnergyRatio: -0.75,
          breweryPolicyManpowerRatio: 0.01,
          woodRatio: 0,
          biolabBiofuelScienceMaxRatio: 0.02,
        },
        unlocked: false,
        blocked: false,
        isRelation: true,
        blocks: ["sharkRelationsScribes", "sharkRelationsMerchants"],
        calculateEffects: function (self, game) {
          if (game.ironWill) {
            self.effects["refinePolicyRatio"] = 0;
            self.effects["woodRatio"] = 0.25;
          } else {
            self.effects["refinePolicyRatio"] = 0.25;
            self.effects["woodRatio"] = 0;
          }
        },
        upgrades: {
          buildings: ["biolab", "brewery"],
        },
        evaluateLocks: function (game) {
          return game.science.checkRelation("sharks", 20);
        },
      },
      {
        name: "griffinRelationsMetallurgists",
        effects: {
          calcinerSteelRatioBonus: 0.15,
        },
        unlocked: false,
        blocked: false,
        isRelation: true,
        blocks: ["griffinRelationsMachinists", "griffinRelationsScouts"],
        evaluateLocks: function (game) {
          return game.science.checkRelation("griffins", 20);
        },
      },
      {
        name: "griffinRelationsScouts",
        effects: {
          hunterRatio: 0.5,
        },
        unlocked: false,
        blocked: false,
        isRelation: true,
        blocks: ["griffinRelationsMachinists", "griffinRelationsMetallurgists"],
        evaluateLocks: function (game) {
          return game.science.checkRelation("griffins", 20);
        },
      },
      {
        name: "griffinRelationsMachinists",
        effects: {
          magnetoBoostBonusPolicy: 0.005,
        },
        unlocked: false,
        blocked: false,
        isRelation: true,
        blocks: ["griffinRelationsMetallurgists", "griffinRelationsScouts"],
        upgrades: {
          buildings: ["steamworks"],
        },
        evaluateLocks: function (game) {
          return game.science.checkRelation("griffins", 20);
        },
      },
      {
        name: "nagaRelationsMasons",
        effects: {
          quarrySlabCraftBonus: 0.025,
        },
        unlocked: false,
        blocked: false,
        isRelation: true,
        upgrades: {
          buildings: ["quarry"],
        },
        blocks: ["nagaRelationsCultists", "nagaRelationsArchitects"],
        evaluateLocks: function (game) {
          return game.science.checkRelation("nagas", 20);
        },
      },
      {
        name: "nagaRelationsCultists",
        effects: {
          zigguratTempleEffectPolicy: 0.1,
        },
        unlocked: false,
        blocked: false,
        isRelation: true,
        upgrades: {
          buildings: ["ziggurat"],
        },
        blocks: ["nagaRelationsMasons", "nagaRelationsArchitects"],
        evaluateLocks: function (game) {
          return game.science.checkRelation("nagas", 20);
        },
      },
      {
        name: "nagaRelationsArchitects",
        effects: {
          nagaBlueprintTradeChance: 0,
          blueprintCraftRatio: 0,
        },
        unlocked: false,
        blocked: false,
        isRelation: true,
        blocks: ["nagaRelationsMasons", "nagaRelationsCultists"],
        calculateEffects: function (self, game) {
          const nagaEmbassies = game.diplomacy.get("nagas").embassyLevel;
          self.effects["nagaBlueprintTradeChance"] = Math.min(
            nagaEmbassies * 0.0025,
            0.1,
          );
          if (nagaEmbassies > 40) {
            self.effects["blueprintCraftRatio"] = (nagaEmbassies - 40) * 0.02;
          } else {
            self.effects["blueprintCraftRatio"] = 0;
          }
        },
        evaluateLocks: function (game) {
          return game.science.checkRelation("nagas", 20);
        },
      },
      {
        name: "spiderRelationsGeologists",
        effects: {
          mineralsPolicyRatio: 0,
          coalPolicyRatio: 0,
          goldPolicyRatio: 0,
        },
        unlocked: false,
        blocked: false,
        isRelation: true,
        blocks: ["spiderRelationsChemists", "spiderRelationsPaleontologists"],
        evaluateLocks: function (game) {
          return game.science.checkRelation("spiders", 10);
        },
        calculateEffects: function (self, game) {
          const spiderEmbassies = game.diplomacy.get("spiders").embassyLevel;
          const bonus = Math.min(0.002 * spiderEmbassies, 0.15);
          for (const effect in self.effects) {
            self.effects[effect] = bonus;
          }
        },
      },
      {
        name: "spiderRelationsChemists",
        //Spiders now trade Kerosene
        unlocked: false,
        blocked: false,
        isRelation: true,
        blocks: ["spiderRelationsGeologists", "spiderRelationsPaleontologists"],
        evaluateLocks: function (game) {
          return game.science.checkRelation("spiders", 10);
        },
        calculateEffects: function (self, game) {
          const spiders = game.diplomacy.get("spiders");
          const spiderRelations = self.researched;
          const sells = [];
          for (let i = 0; i < spiders.sells.length; i++) {
            const sell = spiders.sells[i]["name"];
            sells.push(sell);
            if (sell == "kerosene") {
              spiders.sells.splice(i); //Remove kerosene on load
            }
          }
          if (spiderRelations) {
            spiders.sells.push({
              name: "kerosene",
              value: 5,
              chance: 0.1,
              width: 0.1,
              minLevel: 10,
            });
          }
        },
      },
      {
        name: "spiderRelationsPaleontologists",
        effects: {
          mintIvoryRatio: 0.15,
          oilPolicyRatio: 0.1,
        },
        unlocked: false,
        blocked: false,
        isRelation: true,
        blocks: ["spiderRelationsChemists", "spiderRelationsGeologists"],
        evaluateLocks: function (game) {
          return game.science.checkRelation("spiders", 10);
        },
      },
      {
        name: "dragonRelationsPhysicists",
        effects: {
          reactorEnergyRatio: 0.25,
          harborLimitRatioPolicy: 0.05,
        },
        unlocked: false,
        blocked: false,
        isRelation: true,
        blocks: ["dragonRelationsAstrologers", "dragonRelationsDynamicists"],
        upgrades: {
          buildings: ["harbor"],
        },
        evaluateLocks: function (game) {
          return game.science.checkRelation("dragons", 10);
        },
      },
      {
        name: "dragonRelationsAstrologers",
        effects: {
          starEventChance: 0.004,
          starchartPolicyRatio: 0.03,
        },
        unlocked: false,
        blocked: false,
        isRelation: true,
        blocks: ["dragonRelationsPhysicists", "dragonRelationsDynamicists"],
        calculateEffects: function (self, game) {
          const cycle = game.calendar.cycleYear + 1;
          self.effects["starEventChance"] = cycle * 0.004;
          self.effects["starchartPolicyRatio"] = cycle * 0.03;
        },
        evaluateLocks: function (game) {
          return game.science.checkRelation("dragons", 10);
        },
      },
      {
        name: "dragonRelationsDynamicists",
        effects: {
          tradeCatpowerDiscount: 5,
          huntCatpowerDiscount: 10,
          catpowerReductionRatio: 0.5,
        },
        unlocked: false,
        blocked: false,
        isRelation: true,
        blocks: ["dragonRelationsPhysicists", "dragonRelationsAstrologers"],
        calculateEffects: function (_self, _game) {},
        evaluateLocks: function (game) {
          return game.science.checkRelation("dragons", 10);
        },
      },
      //----------------   Philosophy   --------------------
      {
        name: "stoicism",
        effects: {
          luxuryDemandRatio: -0.5,
          breweryConsumptionRatio: -0.25,
        },
        unlocked: false,
        blocked: false,
        blocks: ["epicurianism"],
        unlocks: {
          policies: ["rationality", "mysticism", "rationing", "frugality"],
        },
        upgrades: {
          buildings: ["brewery"],
        },
      },
      {
        name: "epicurianism",
        effects: {
          luxuryHappinessBonus: 1,
        },
        unlocked: false,
        blocked: false,
        blocks: ["stoicism"],
        unlocks: {
          policies: ["rationality", "mysticism", "carnivale", "extravagance"],
        },
      },
      {
        name: "carnivale",
        effects: {
          festivalArrivalRatio: 0.3,
          festivalLuxuryConsumptionRatio: 0.3,
        },
        unlocked: false,
        blocked: false,
        blocks: ["extravagance"],
      },
      {
        name: "extravagance",
        effects: {
          luxuryDemandRatio: 2,
          consumableLuxuryHappiness: 5,
        },
        unlocked: false,
        blocked: false,
        blocks: ["carnivale"],
      },
      {
        name: "rationing",
        effects: {
          hapinnessConsumptionRatio: -0.1,
          hunterRatio: 0.1,
        },
        unlocked: false,
        blocked: false,
        blocks: ["frugality"],
      },
      {
        name: "frugality",
        effects: {
          mintRatio: 0.1,
        },
        unlocked: false,
        blocked: false,
        blocks: ["rationing"],
        upgrades: {
          buildings: ["mint"],
        },
      },
      {
        name: "rationality",
        effects: {
          sciencePolicyRatio: 0.05,
          ironPolicyRatio: 0.05,
        },
        unlocked: false,
        blocked: false,
        blocks: ["mysticism"],
      },
      {
        name: "mysticism",
        effects: {
          culturePolicyRatio: 0.05,
          faithPolicyRatio: 0.05,
        },
        unlocked: false,
        blocked: false,
        blocks: ["rationality"],
      },
      //----------------   Environmental Policy   --------------------
      {
        name: "stripMining",
        effects: {
          environmentUnhappiness: -2,
          mineralsPolicyRatio: 0.3,
          cathPollutionRatio: 0.05,
        },
        unlocked: false,
        unlocks: {
          policies: ["sustainability", "fullIndustrialization"],
        },
        blocked: false,
        blocks: ["clearCutting", "environmentalism"],
      },
      {
        name: "clearCutting",
        effects: {
          environmentUnhappiness: -2,
          woodPolicyRatio: 0.3,
          cathPollutionRatio: 0.05,
        },
        unlocked: false,
        unlocks: {
          policies: ["sustainability", "fullIndustrialization"],
        },
        blocked: false,
        blocks: ["stripMining", "environmentalism"],
      },
      {
        name: "environmentalism",
        effects: {
          environmentHappinessBonus: 3,
          cathPollutionRatio: -0.05,
        },
        unlocked: false,
        unlocks: {
          policies: ["conservation", "openWoodlands"],
        },
        blocked: false,
        blocks: ["stripMining", "clearCutting"],
      },
      {
        name: "sustainability",
        effects: {
          environmentHappinessBonus: 5,
          cathPollutionRatio: -0.05,
        },
        unlocked: false,
        blocked: false,
        blocks: ["fullIndustrialization"],
        evaluateLocks: function (game) {
          return (
            (game.science.getPolicy("stripMining").researched ||
              game.science.getPolicy("clearCutting").researched) &&
            game.science.get("industrialization").researched
          );
        },
      },
      {
        name: "fullIndustrialization",
        upgrades: {
          buildings: ["factory"],
        },
        effects: {
          environmentFactoryCraftBonus: 0.05,
          cathPollutionRatio: 0.05,
        },
        unlocked: false,
        blocked: false,
        blocks: ["sustainability"],
        evaluateLocks: function (game) {
          return (
            (game.science.getPolicy("stripMining").researched ||
              game.science.getPolicy("clearCutting").researched) &&
            game.science.get("industrialization").researched
          );
        },
      },
      {
        name: "conservation",
        effects: {
          environmentHappinessBonus: 5,
          cathPollutionRatio: -0.05,
        },
        unlocked: false,
        blocked: false,
        blocks: ["openWoodlands"],
        evaluateLocks: function (game) {
          return (
            game.science.getPolicy("environmentalism").researched &&
            game.science.get("ecology").researched
          );
        },
      },
      {
        name: "openWoodlands",
        effects: {
          mineralsPolicyRatio: 0.125,
          woodPolicyRatio: 0.125,
          cathPollutionRatio: 0.05,
        },
        unlocked: false,
        blocked: false,
        blocks: ["conservation"],
        evaluateLocks: function (game) {
          return (
            game.science.getPolicy("environmentalism").researched &&
            game.science.get("ecology").researched
          );
        },
      },
      /*{
		//Possible future content: policies specific to the unicorn tears challenge
		//I'd like to have some method of automatic/afk/offline income for tears
    },*/
      {
        name: "cryochamberExtraction",
        unlocked: false,
        blocked: false,
        blocks: ["terraformingInsight"],
        onResearch: function (game) {
          //single use policy
          game.time.getVSU("usedCryochambers").val += 1;
          game.time.getVSU("usedCryochambers").on += 1;
        },
      },
      {
        name: "terraformingInsight",
        effects: {
          terraformingMaxKittensRatio: 0.1,
        },
        unlocked: false,
        blocked: false,
        blocks: ["cryochamberExtraction"],
      } /*{
        name: "spaceBasedTerraforming",
        label: $I("policy.spaceBasedTerraforming.label"),
        description: $I("policy.spaceBasedTerraforming.desc"),
        prices: [
            {name : "culture", val: 45000}
        ],
        effects:{
            "mysticismBonus" : 0.05
        },
        unlocked: false,
        blocked: false,
        blocks:["clearSkies"]
    }, {
        name: "clearSkies",
        label: $I("policy.clearSkies.label"),
        description: $I("policy.clearSkies.desc"),
        prices: [
            {name : "culture", val: 45000}
        ],
        effects:{
            "mysticismBonus" : 0.05
        },
        unlocked: false,
        blocked: false,
        blocks:["spaceBasedTerraforming"]
        }*/,
      //---------------- Pact-related Policies --------------------
      {
        name: "siphoning",
        effects: {
          smallDebtPunishmentExemption: 5,
          repayDebtOnNecrocornGeneration: 1,
        },
        calculateEffects: function (self, game) {
          if (!game.getFeatureFlag("MAUSOLEUM_PACTS")) {
            self.unlocked = false;
            return;
          }
        },
        evaluateLocks: function (game) {
          return (
            game.getFeatureFlag("MAUSOLEUM_PACTS") &&
            game.religion.getTU("mausoleum").val &&
            game.religion.getZU("marker").val
          );
        },
        unlocked: false,
        blocked: false,
        blocks: ["feedingFrenzy", "upfrontPayment"],
      },
      {
        name: "feedingFrenzy",
        effects: {
          feedEldersEfficiencyRatio: 0, //Feeding Levis gives more energy per unit necrocorn spent
          necrocornCorruptionInterference: -0.1, //Reduce necrocorn income
        },
        calculateEffects: function (self, game) {
          //The intent is to call this whenever we gain or lose a Pact.
          if (!game.getFeatureFlag("MAUSOLEUM_PACTS")) {
            self.unlocked = false;
            return;
          }
          //  0 unspent Pacts -->   0% bonus
          // 10 unspent Pacts -->  31% bonus
          // 25 unspent Pacts -->  62% bonus
          // 50 unspent Pacts --> 100% bonus
          //100 unspent Pacts --> 156% bonus
          self.effects["feedEldersEfficiencyRatio"] = game.getUnlimitedDR(
            game.getEffect("pactsAvailable"),
            50,
          );
        },
        evaluateLocks: function (game) {
          return (
            game.getFeatureFlag("MAUSOLEUM_PACTS") &&
            game.religion.getTU("mausoleum").val &&
            game.religion.getZU("marker").val
          );
        },
        unlocked: false,
        blocked: false,
        blocks: ["siphoning", "upfrontPayment"],
      },
      {
        name: "upfrontPayment",
        effects: {
          pactNecrocornConsumption: 5e-5, //This should be a 10% reduction to Pact upkeep
          pactNecrocornUpfrontCost: 2,
          //(See village.js for how we make debt more punishing.)
        },
        calculateEffects: function (self, game) {
          if (!game.getFeatureFlag("MAUSOLEUM_PACTS")) {
            self.unlocked = false;
            return;
          }
          if (!self.upgrades) {
            //This will happen only once.
            //Set upgrades table to include ALL Pacts in the game.
            //This way, it'll automatically include new Pacts added by any future updates!
            self.upgrades = {
              pacts: game.religion.pactsManager.pacts.map(function (pactMeta) {
                return pactMeta.name;
              }),
            };
          }
        },
        evaluateLocks: function (game) {
          return (
            game.getFeatureFlag("MAUSOLEUM_PACTS") &&
            game.religion.getTU("mausoleum").val &&
            game.religion.getZU("marker").val
          );
        },
        onResearch: function (game) {
          //Upon purchasing this policy, the player must immediately pay the upfront cost for all active Pacts.
          const requiredPayment =
            this.effects["pactNecrocornUpfrontCost"] *
            game.religion.pactsManager.countActivePacts();
          if (requiredPayment > 0) {
            game.resPool.addResEvent("necrocorn", -requiredPayment);
            game.msg(
              $I("policy.upfrontPayment.payment.complete", [requiredPayment]),
            );
          }
        },
        upgrades: null, //To be initialized later
        unlocked: false,
        blocked: false,
        blocks: ["siphoning", "feedingFrenzy"],
      },
    ]);

    this.effectsBase = {
      environmentHappinessBonusModifier: 1,
      environmentUnhappinessModifier: 1,
    };

    // note: possible to unlock artificialGravity (and the continuation of
    //	   the space exploration tech tree) iff SPACE_EXPL feature flag
    //
    if (game.getFeatureFlag("SPACE_EXPL")) {
      for (let i = this.techs.length - 1; i >= 0; i--) {
        if (this.techs[i].name == "dimensionalPhysics") {
          if (!this.techs[i].unlocks.tech) {
            this.techs[i].unlocks.tech = ["artificialGravity"];
          }
          break;
        }
      }
    }

    this.game = game;
    this.metaCache = {};
    this.registerMeta("research", this.techs, {
      getEffect: function (meta, name) {
        let effect = 0;
        if (meta.effect) {
          effect = meta.effects[name] || 0;
        }
        return effect;
      },
    });
    this.registerMeta("research", this.policies, {
      getEffect: function (meta, name) {
        let effect = 0;
        if (meta.effect) {
          effect = meta.effects[name] || 0;
        }
        return effect;
      },
    });
    this.setEffectsCachedExisting();
  }

  get(techName) {
    const tech = this.metaCache[techName];
    if (tech) {
      return tech;
    }

    for (let i = this.techs.length - 1; i >= 0; i--) {
      if (this.techs[i].name == techName) {
        this.metaCache[techName] = this.techs[i];
        return this.techs[i];
      }
    }
    console.error("Failed to get tech for tech name '" + techName + "'");
  }

  getPolicy(name) {
    return this.getMeta(name, this.policies);
  }

  checkRelation(race, embassyNeeded) {
    const raceObj = this.game.diplomacy.get(race);
    return raceObj.embassyLevel >= embassyNeeded;
  }

  unlockRelations() {
    //Called on load and every time we buy an embassy to unlock Relations.
    if (this.game.prestige.getPerk("diplomacy").researched) {
      for (let i = this.policies.length - 1; i >= 0; i--) {
        if (this.policies[i].isRelation && !this.policies[i].unlocked) {
          this.game.unlock({ policies: [this.policies[i].name] });
        }
      }
    }
  }

  getPrices(tech) {
    const prices = TechData.getPrices(tech.name);

    let prices_result = $.extend(true, [], prices); // Create a new array to keep original values
    prices_result = this.game.village.getEffectLeader(
      "scientist",
      prices_result,
    );

    // this is to force Gold Ore pathway in BSK+IW and avoid soft locks
    if (this.game.ironWill && this.game.challenges.isActive("blackSky")) {
      if (tech.name == "construction") {
        prices_result = prices_result.concat([{ name: "gold", val: 5 }]);
      }
    }

    if (this.game.challenges.isActive("unicornTears")) {
      const priceScaling = this.game.getEffect("scienceTearsPricesChallenge");
      if (priceScaling > 0) {
        //If the tech costs manuscripts, add unicorns to the price.
        //If the tech costs compendia, add unicorn tears to the price.
        //If the tech costs blueprints, add alicorns to the price.
        for (let i = 0; i < prices.length; i += 1) {
          switch (prices[i].name) {
            case "manuscript":
              prices_result = prices_result.concat([
                { name: "unicorns", val: prices[i].val * priceScaling },
              ]);
              break;
            case "compedium":
              prices_result = prices_result.concat([
                { name: "tears", val: prices[i].val * priceScaling },
              ]);
              break;
            case "blueprint":
              //Alicorn requirement is independent of the cost of the tech
              //Minimum of 1, maximum of 10 with LDR.
              prices_result = prices_result.concat([
                {
                  name: "alicorn",
                  val: Math.max(1, this.game.getLimitedDR(priceScaling, 10)),
                },
              ]);
              break;
          }
        }
      }
    }

    return prices_result;
  }
  /*getEffect: function(effectName){
        var effect = 0;
        for (var i = 0; i < this.meta.length; i++){
            var effectMeta = this.getMetaEffect(effectName, this.meta[i]);
            effect += effectMeta;
        }
        return effect;
    },*/
  resetState() {
    for (let i = 0; i < this.techs.length; i++) {
      const tech = this.techs[i];
      tech.unlocked = tech.name == "calendar";
      tech.researched = false;
    }
    for (let i = 0; i < this.policies.length; i++) {
      const policy = this.policies[i];
      policy.unlocked = false;
      policy.blocked = false;
      policy.researched = false;
    }
    this.hideResearched = false;
    this.policyToggleBlocked = false;
    this.policyToggleResearched = false;
  }

  save(saveData) {
    saveData.science = {
      hideResearched: this.hideResearched,
      policyToggleResearched: this.policyToggleResearched,
      policyToggleBlocked: this.policyToggleBlocked,
      techs: this.filterMetadata(this.techs, [
        "name",
        "unlocked",
        "researched",
      ]),
      policies: this.filterMetadata(this.policies, [
        "name",
        "unlocked",
        "blocked",
        "researched",
      ]),
    };
  }

  load(saveData) {
    if (saveData.science) {
      this.hideResearched = saveData.science.hideResearched;
      this.policyToggleResearched = saveData.science.policyToggleResearched;
      this.policyToggleBlocked = saveData.science.policyToggleBlocked;
      this.loadMetadata(this.techs, saveData.science.techs, "technologies");
      this.loadMetadata(this.policies, saveData.science.policies, "policies");
    }
  }

  /**
   * If the game has been updated since the player last played, the devs may have added new features that
   * are unlocked by techs the player already has.  If that's the case, we need to re-unlock things so
   * that the player can use the new features as intended.
   */
  afterLoad() {
    //re-unlock technologies in case we have modified something
    //re-trigger handlers
    for (let i = this.techs.length - 1; i >= 0; i--) {
      const tech = this.techs[i];
      if (!tech.researched) {
        continue;
      }
      if (tech.handler) {
        tech.handler(this.game);
      }

      this.game.unlock(tech.unlocks);
    }
    //re-unlock policies in case we have modified something
    for (let i = this.policies.length - 1; i >= 0; i--) {
      const policy = this.policies[i];
      if (!policy.researched) {
        continue;
      }

      this.game.unlock(policy.unlocks);
    }
  }

  unlockAll() {
    for (const i in this.techs) {
      const tech = this.techs[i];
      tech.researched = true;
      tech.unlocked = true;
      this.game.unlock(tech.unlocks);
    }
    for (const i in this.policies) {
      const policy = this.policies[i];
      policy.unlocked = true;
      this.game.unlock(policy.unlocks);
    }

    this.game.msg("All techs are unlocked!");
  }
  /*updateEffectCached: function() {
        var effectsBase = this.effectsBase;
        if (effectsBase){
             effectsBase = this.game.resPool.addBarnWarehouseRatio(effectsBase);
        }

        for (var name in this.effectsCachedExisting) {
             // Add effect from meta
             var effect = 0;
             for (var i = 0; i < this.meta.length; i++){
                var effectMeta = this.getMetaEffect(name, this.meta[i]);
                effect += effectMeta;
             }

             // Previously, catnip demand (or other buildings that both affect the same resource)
             // could have theoretically had more than 100% reduction because they diminished separately,
             // this takes the total effect and diminishes it as a whole.
             if (this.game.isHyperbolic(name) && effect !== 0) {
             effect = this.game.getLimitedDR(effect, 1.0);
             }

             // Add effect from effectsBase
             if (effectsBase && effectsBase[name]) {
             effect += effectsBase[name];
             }

             // Add effect in globalEffectsCached, in addition of other managers
             this.game.globalEffectsCached[name] = typeof(this.game.globalEffectsCached[name]) == "number" ? this.game.globalEffectsCached[name] + effect : effect;
             }
			 }*/
  //update: function(){
  //}
}

registerClass("classes.managers.ScienceManager", ScienceManager);
