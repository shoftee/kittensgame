// @ts-check
/**
 * Behold the bringer of light!
 */
const policySensitiveSpaceBuildings = {
  transkittenism: ["moonBase"],
  militarizeSpace: ["sattelite"],
};

const buildingSensitiveSpaceBuildings = {
  warehouse: ["moonBase", "planetCracker", "cryostation"],
  aiCore: ["moonBase"],
};

const transcendenceUpgradeSensitiveSpaceBuildings = {
  blackNexus: ["spaceBeacon"],
};

const zigguratUpgradeSensitiveSpaceBuildings = {
  blackPyramid: ["spaceBeacon"],
};

const pactSensitiveSpaceBuildings = {
  pactOfChronicler: ["hrHarvester"],
};

const voidSpaceUpgradeSensitiveSpaceBuildings = {
  voidRift: ["hrHarvester"],
};

const spaceBuildingSensitiveSpaceBuildings = {
  heatsink: ["containmentChamber"],
  hydroponics: ["terraformingStation"],
  moltenCore: ["tectonic"],
};

class SpaceManager extends com.nuclearunicorn.core.TabManager {
  constructor(game) {
    super();

    this.game = game;
    this.hideResearched = false;
    this.spaceBuildingsMap = [];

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
    subscribe("religion/pactChanged", this.onPactChanged.bind(this));
    subscribe(
      "time/voidSpaceUpgradeChanged",
      this.onVoidSpaceUpgradeChanged.bind(this),
    );
    subscribe("space/buildingChanged", this.onSpaceBuildingChanged.bind(this));

    /*
     * Planets and celestial bodies from left to right:
     *
     * Charon, Umbra (black hole), Yarn (terraformable?), Helios (Sun), Cath, Redmoon (Cath satellite), Dune, Piscine, Terminus (ice giant), Kairo (dwarf planet)
     *
     */

    this.programs = [
      {
        name: "orbitalLaunch",
        label: $I("space.orbitalLaunch.label"),
        description: $I("space.orbitalLaunch.desc"),
        prices: [
          { name: "oil", val: 15000 },
          { name: "manpower", val: 5000 },
          { name: "science", val: 100000 },
          { name: "starchart", val: 250 },
        ],
        unlocks: {
          planet: ["cath"],
          spaceMission: ["moonMission"],
        },
      },
      {
        name: "moonMission",
        label: $I("space.moonMission.label"),
        description: $I("space.moonMission.desc"),
        prices: [
          { name: "titanium", val: 5000 },
          { name: "oil", val: 45000 },
          { name: "science", val: 125000 },
          { name: "starchart", val: 500 },
        ],
        unlocks: {
          planet: ["moon"],
          spaceMission: ["duneMission", "piscineMission"],
        },
      },
      {
        name: "duneMission",
        label: $I("space.duneMission.label"),
        description: $I("space.duneMission.desc"),
        prices: [
          { name: "titanium", val: 7000 },
          { name: "science", val: 175000 },
          { name: "starchart", val: 1000 },
          { name: "kerosene", val: 75 },
        ],
        unlocks: {
          planet: ["dune"],
          spaceMission: ["heliosMission"],
          policies: ["technocracy", "theocracy", "expansionism"],
        },
      },
      {
        name: "piscineMission",
        label: $I("space.piscineMission.label"),
        description: $I("space.piscineMission.desc"),
        prices: [
          { name: "titanium", val: 9000 },
          { name: "science", val: 200000 },
          { name: "starchart", val: 1500 },
          { name: "kerosene", val: 250 },
        ],
        unlocks: {
          planet: ["piscine"],
          spaceMission: ["terminusMission"],
        },
      },
      {
        name: "heliosMission",
        label: $I("space.heliosMission.label"),
        description: $I("space.heliosMission.desc"),
        prices: [
          { name: "titanium", val: 15000 },
          { name: "science", val: 250000 },
          { name: "starchart", val: 3000 },
          { name: "kerosene", val: 1250 },
        ],
        unlocks: {
          planet: ["helios"],
          spaceMission: ["yarnMission"],
        },
      },
      {
        name: "terminusMission",
        label: $I("space.terminusMission.label"),
        description: $I("space.terminusMission.desc"),
        prices: [
          { name: "titanium", val: 12000 },
          { name: "science", val: 225000 },
          { name: "starchart", val: 2500 },
          { name: "kerosene", val: 750 },
        ],
        unlocks: {
          planet: ["terminus"],
          spaceMission: ["heliosMission", "kairoMission"],
        },
      },
      {
        name: "kairoMission",
        label: $I("space.kairoMission.label"),
        description: $I("space.kairoMission.desc"),
        prices: [
          { name: "titanium", val: 20000 },
          { name: "science", val: 300000 },
          { name: "starchart", val: 5000 },
          { name: "kerosene", val: 7500 },
        ],
        unlocks: {
          planet: ["kairo"],
          spaceMission: ["rorschachMission"],
        },
      },
      {
        name: "rorschachMission",
        label: $I("space.rorschachMission.label"),
        description: $I("space.rorschachMission.desc"),
        prices: [
          { name: "titanium", val: 80000 },
          { name: "science", val: 500000 },
          { name: "starchart", val: 15000 },
          { name: "kerosene", val: 25000 },
        ],
        unlocks: {
          spaceMission: ["centaurusSystemMission"],
        },
      },
      {
        name: "yarnMission",
        label: $I("space.yarnMission.label"),
        description: $I("space.yarnMission.desc"),
        prices: [
          { name: "titanium", val: 35000 },
          { name: "science", val: 350000 },
          { name: "starchart", val: 7500 },
          { name: "kerosene", val: 12000 },
        ],
        unlocks: {
          planet: ["yarn"],
          spaceMission: ["umbraMission"],
        },
      },
      {
        name: "umbraMission",
        label: $I("space.umbraMission.label"),
        description: $I("space.umbraMission.desc"),
        prices: [
          { name: "science", val: 500000 },
          { name: "starchart", val: 25000 },
          { name: "kerosene", val: 25000 },
          { name: "thorium", val: 15000 },
        ],
        unlocks: {
          planet: ["umbra"],
          spaceMission: ["charonMission"],
        },
      },
      {
        name: "charonMission",
        label: $I("space.charonMission.label"),
        description: $I("space.charonMission.desc"),
        prices: [
          { name: "science", val: 750000 },
          { name: "starchart", val: 75000 },
          { name: "kerosene", val: 35000 },
          { name: "thorium", val: 35000 },
        ],
        unlocks: {
          planet: ["charon"],
        },
      },
      {
        name: "centaurusSystemMission",
        label: $I("space.centaurusSystemMission.label"),
        description: $I("space.centaurusSystemMission.desc"),
        prices: [
          { name: "titanium", val: 40000 },
          { name: "science", val: 800000 },
          { name: "starchart", val: 100000 },
          { name: "kerosene", val: 50000 },
          { name: "thorium", val: 50000 },
        ],
        unlocks: {
          challenges: ["energy"],
          planet: ["centaurusSystem"],
          spaceMission: ["furthestRingMission"],
        },
      },
      {
        name: "furthestRingMission",
        label: $I("space.furthestRingMission.label"),
        description: $I("space.furthestRingMission.desc"),
        prices: [
          { name: "science", val: 1250000 },
          { name: "starchart", val: 500000 },
          { name: "kerosene", val: 75000 },
          { name: "thorium", val: 75000 },
        ],
        unlocks: {
          planet: ["furthestRing"],
        },
      },
    ];

    //============================================================================

    this.planets = [
      {
        name: "cath",
        label: $I("space.planet.cath.label"),
        routeDays: 0,
        buildings: [
          {
            name: "spaceElevator",
            label: $I("space.planet.cath.spaceElevator.label"),
            description: $I("space.planet.cath.spaceElevator.desc"),
            unlocked: false,
            priceRatio: 1.15,
            prices: [
              { name: "titanium", val: 6000 },
              { name: "unobtainium", val: 50 },
              { name: "science", val: 75000 },
            ],
            requiredTech: ["orbitalEngineering", "nanotechnology"],
            effects: {
              oilReductionRatio: 0,
              spaceRatio: 0,
              prodTransferBonus: 0,
            },
            calculateEffects: function (self, _game) {
              self.effects = {
                oilReductionRatio: 0.05,
                spaceRatio: 0.01,
                prodTransferBonus: 0.001,
              };
            },
          },
          {
            name: "sattelite",
            label: $I("space.planet.cath.sattelite.label"),
            description: $I("space.planet.cath.sattelite.desc"),
            unlocked: false,
            prices: [
              { name: "titanium", val: 2500 },
              { name: "oil", val: 15000 },
              { name: "science", val: 100000 },
              { name: "starchart", val: 325 },
            ],
            priceRatio: 1.08,
            requiredTech: ["sattelites"],
            effects: {
              observatoryRatio: 0,
              starchartPerTickBaseSpace: 0,
              energyConsumption: 0,
              energyProduction: 0,
            },
            unlocks: {
              policies: ["outerSpaceTreaty", "militarizeSpace"],
            },
            calculateEffects: function (self, game) {
              if (self.val > 0) {
                game.time.queue.unlockQueueSource("spaceBuilding");
              }
              const observatoryRatioTemp =
                0.05 * (1 + game.getEffect("satelliteSynergyBonus"));
              self.effects = {
                observatoryRatio: observatoryRatioTemp,
                starchartPerTickBaseSpace: 0.001,
                energyConsumption: 0,
                energyProduction: 0,
              };
              if (game.workshop.get("solarSatellites").researched) {
                self.effects["energyProduction"] = 1;
                self.on = self.val;
                self.togglable = false;
              } else {
                self.effects["energyConsumption"] = 1;
              }

              publish("space/buildingChanged", self.name); //this way observatories won't have to use action

              if (game.challenges.isActive("blackSky")) {
                self.effects["starchartPerTickBaseSpace"] *=
                  1 / (1 + game.getEffect("bskSattelitePenalty"));
              }
            },
            unlockScheme: {
              name: "space",
              threshold: 24,
            },
          },
          {
            name: "spaceStation",
            label: $I("space.planet.cath.spaceStation.label"),
            description: $I("space.planet.cath.spaceStation.desc"),
            unlocked: false,
            prices: [
              { name: "oil", val: 35000 },
              { name: "science", val: 150000 },
              { name: "starchart", val: 425 },
              { name: "alloy", val: 750 },
            ],
            priceRatio: 1.12,
            requiredTech: ["orbitalEngineering"],
            effects: {
              scienceRatio: 0,
              maxKittens: 0,
              energyConsumption: 0,
            },
            calculateEffects: function (self, _game) {
              const effects = {
                scienceRatio: 0.5,
                maxKittens: 2,
              };
              effects["energyConsumption"] = 10;
              self.effects = effects;
            },
            unlocks: {
              tabs: ["village"],
            },
            breakIronWill: true,
          },
        ],

        calculateEffects: function (self, game) {
          if (game.science.get("rocketry").researched) {
            game.time.queue.unlockQueueSource("spaceMission");
          }
        },
      },
      {
        name: "moon",
        label: $I("space.planet.moon.label"),
        routeDays: 30,
        buildings: [
          {
            name: "moonOutpost",
            label: $I("space.planet.moon.moonOutpost.label"),
            description: $I("space.planet.moon.moonOutpost.desc"),
            unlocked: false,
            priceRatio: 1.12,
            prices: [
              { name: "oil", val: 55000 },
              { name: "uranium", val: 500 },
              { name: "science", val: 100000 },
              { name: "starchart", val: 650 },
              { name: "concrate", val: 150 },
              { name: "alloy", val: 750 },
            ],
            effects: {
              uraniumPerTickCon: 0,
              unobtainiumPerTickSpace: 0,
              energyConsumption: 0,
            },
            calculateEffects: function (self, game) {
              const effects = {
                uraniumPerTickCon: -0.35,
                unobtainiumPerTickSpace:
                  0.007 * (1 + game.getEffect("lunarOutpostRatio")),
              };
              effects["energyConsumption"] = 5;

              self.effects = effects;
            },
            lackResConvert: false,
            action: function (self, game) {
              self.effects["uraniumPerTickCon"] = -0.35;
              self.effects["unobtainiumPerTickSpace"] =
                0.007 * (1 + game.getEffect("lunarOutpostRatio"));
              const amt = game.resPool.getAmtDependsOnStock(
                [{ res: "uranium", amt: -self.effects["uraniumPerTickCon"] }],
                self.on,
              );
              self.effects["uraniumPerTickCon"] *= amt;
              self.effects["unobtainiumPerTickSpace"] *= amt;

              return amt;
            },
          },
          {
            name: "moonBase",
            label: $I("space.planet.moon.moonBase.label"),
            description: $I("space.planet.moon.moonBase.desc"),
            unlocked: false,
            priceRatio: 1.12,
            prices: [
              { name: "titanium", val: 9500 },
              { name: "oil", val: 70000 },
              { name: "unobtainium", val: 50 },
              { name: "science", val: 100000 },
              { name: "starchart", val: 700 },
              { name: "concrate", val: 250 },
            ],
            effects: {
              catnipMax: 0,
              woodMax: 0,
              mineralsMax: 0,
              coalMax: 0,
              ironMax: 0,
              titaniumMax: 0,
              oilMax: 0,
              unobtainiumMax: 0,
              energyConsumption: 0,
            },
            calculateEffects: function (self, game) {
              const spaceportRatio = 1 + game.getEffect("moonBaseStorageBonus");
              const effects = {
                catnipMax: 45000 * spaceportRatio,
                woodMax: 25000 * spaceportRatio,
                mineralsMax: 30000 * spaceportRatio,
                coalMax: 3500 * spaceportRatio,
                ironMax: 9000 * spaceportRatio,
                titaniumMax: 1250 * spaceportRatio,
                oilMax: 3500 * spaceportRatio,
                unobtainiumMax: 150 * spaceportRatio,
                energyConsumption: 0,
              };
              effects["energyConsumption"] = game.workshop.get("amBases")
                .researched
                ? 5
                : 10;

              if (game.workshop.get("aiBases").researched) {
                const aiBasesModifier =
                  1 + game.getEffect("aiCoreUpgradeBonus");
                for (const key in effects) {
                  if (key != "energyConsumption") {
                    effects[key] *=
                      1 + game.bld.get("aiCore").on * 0.1 * aiBasesModifier;
                  }
                }
              }
              self.effects = effects;
            },
          },
        ],
      },
      {
        name: "dune",
        label: $I("space.planet.dune.label"),
        routeDays: 356,
        buildings: [
          {
            name: "planetCracker",
            label: $I("space.planet.dune.planetCracker.label"),
            description: $I("space.planet.dune.planetCracker.desc"),
            unlocked: false,
            priceRatio: 1.18,
            prices: [
              { name: "science", val: 125000 },
              { name: "starchart", val: 2500 },
              { name: "alloy", val: 1750 },
              { name: "kerosene", val: 50 },
            ],
            effects: {
              uraniumPerTickSpace: 0,
              uraniumMax: 0,
            },
            calculateEffects: function (self, game) {
              self.effects = {
                uraniumPerTickSpace: 0.3 * (1 + game.getEffect("crackerRatio")),
                uraniumMax:
                  1750 * (1 + game.getEffect("planetCrackerStorageBonus")),
              };
            },
          },
          {
            name: "hydrofracturer",
            label: $I("space.planet.dune.hydrofracturer.label"),
            description: $I("space.planet.dune.hydrofracturer.desc"),
            unlocked: false,
            priceRatio: 1.18,
            prices: [
              { name: "science", val: 150000 },
              { name: "starchart", val: 750 },
              { name: "alloy", val: 1025 },
              { name: "kerosene", val: 100 },
            ],
            effects: {
              oilPerTickAutoprodSpace: 0,
            },
            calculateEffects: function (self, _game) {
              self.effects = {
                oilPerTickAutoprodSpace: 0.5,
              };
            },
            unlockScheme: {
              name: "fluid",
              threshold: 10,
            },
          },
          {
            name: "spiceRefinery",
            label: $I("space.planet.dune.spiceRefinery.label"),
            description: $I("space.planet.dune.spiceRefinery.desc"),
            unlocked: false,
            priceRatio: 1.15,
            prices: [
              { name: "science", val: 75000 },
              { name: "starchart", val: 500 },
              { name: "alloy", val: 500 },
              { name: "kerosene", val: 125 },
            ],
            effects: {
              spicePerTickAutoprodSpace: 0,
            },
            calculateEffects: function (self, _game) {
              self.effects = {
                spicePerTickAutoprodSpace: 0.025,
              };
            },
            unlockScheme: {
              name: "dune",
              threshold: 10,
            },
          },
        ],
      },
      {
        name: "piscine",
        label: $I("space.planet.piscine.label"),
        routeDays: 256,
        buildings: [
          {
            name: "researchVessel",
            label: $I("space.planet.piscine.researchVessel.label"),
            description: $I("space.planet.piscine.researchVessel.desc"),
            unlocked: false,
            priceRatio: 1.15,
            prices: [
              { name: "titanium", val: 12500 },
              { name: "starchart", val: 100 },
              { name: "alloy", val: 2500 },
              { name: "kerosene", val: 250 },
            ],
            effects: {
              scienceMax: 0,
              starchartPerTickBaseSpace: 0,
            },
            calculateEffects: function (self, game) {
              self.effects = {
                scienceMax: 10000 * (1 + game.getEffect("spaceScienceRatio")),
                starchartPerTickBaseSpace: game.challenges.isActive("blackSky")
                  ? 0
                  : 0.01,
              };
            },
            unlockScheme: {
              name: "vessel",
              threshold: 20,
            },
          },
          {
            name: "orbitalArray",
            label: $I("space.planet.piscine.orbitalArray.label"),
            description: $I("space.planet.piscine.orbitalArray.desc"),
            unlocked: false,
            priceRatio: 1.15,
            prices: [
              { name: "science", val: 250000 },
              { name: "starchart", val: 2000 },
              { name: "eludium", val: 100 },
              { name: "kerosene", val: 500 },
            ],
            effects: {
              spaceRatio: 0,
              energyConsumption: 0,
            },
            calculateEffects: function (self, _game) {
              const effects = {
                spaceRatio: 0.02,
              };
              effects["energyConsumption"] = 20;
              self.effects = effects;
            },
          },
        ],
      },
      {
        name: "helios", //technically it is a planet from the game point of view
        label: $I("space.planet.helios.label"),
        routeDays: 1200,
        buildings: [
          {
            name: "sunlifter",
            label: $I("space.planet.helios.sunlifter.label"),
            description: $I("space.planet.helios.sunlifter.desc"),
            unlocked: false,
            priceRatio: 1.15,
            prices: [
              { name: "science", val: 500000 },
              { name: "eludium", val: 225 },
              { name: "kerosene", val: 2500 },
            ],
            effects: {
              antimatterProduction: 0,
              energyProduction: 0,
            },
            calculateEffects: function (self, _game) {
              self.effects = {
                antimatterProduction: 1,
                energyProduction: 30,
              };
            },
          },
          {
            name: "containmentChamber",
            label: $I("space.planet.helios.containmentChamber.label"),
            description: $I("space.planet.helios.containmentChamber.desc"),
            unlocked: false,
            priceRatio: 1.125,
            prices: [
              { name: "science", val: 500000 },
              { name: "kerosene", val: 2500 },
            ],
            effects: {
              antimatterMax: 0,
              energyConsumption: 0,
            },
            calculateEffects: function (self, game) {
              const effects = {
                antimatterMax:
                  100 * (1 + game.space.getBuilding("heatsink").val * 0.02),
                energyConsumption:
                  50 * (1 + game.space.getBuilding("heatsink").val * 0.01),
              };

              self.effects = effects;
            },
          },
          {
            name: "heatsink",
            label: $I("space.planet.helios.heatsink.label"),
            description: $I("space.planet.helios.heatsink.desc"),
            unlocked: false,
            priceRatio: 1.12,
            prices: [
              { name: "science", val: 125000 },
              { name: "relic", val: 1 },
              { name: "kerosene", val: 5000 },
              { name: "thorium", val: 12500 },
            ],
            effects: {},
            calculateEffects: function (_self, _game) {},
          },
          {
            name: "sunforge",
            label: $I("space.planet.helios.sunforge.label"),
            description: $I("space.planet.helios.sunforge.desc"),
            unlocked: false,
            priceRatio: 1.12,
            prices: [
              { name: "antimatter", val: 250 },
              { name: "science", val: 100000 },
              { name: "relic", val: 1 },
              { name: "kerosene", val: 1250 },
            ],
            effects: {
              baseMetalMaxRatio: 0.01,
            },
            calculateEffects: function (_self, _game) {
              //todo use secondary booster structure
            } /*,
			upgrades: {
				spaceBuilding: ["containmentChamber"]
			}*/,
          },
        ],
      },
      {
        name: "terminus",
        label: $I("space.planet.terminus.label"),
        routeDays: 2500,
        buildings: [
          {
            name: "cryostation",
            label: $I("space.planet.terminus.cryostation.label"),
            description: $I("space.planet.terminus.cryostation.desc"),
            unlocked: false,
            priceRatio: 1.12,
            prices: [
              { name: "science", val: 200000 },
              { name: "concrate", val: 1500 },
              { name: "eludium", val: 25 },
              { name: "kerosene", val: 500 },
            ],
            effects: {
              woodMax: 0,
              mineralsMax: 0,
              coalMax: 0,
              ironMax: 0,
              titaniumMax: 0,
              oilMax: 0,
              uraniumMax: 0,
              unobtainiumMax: 0,
            },
            calculateEffects: function (self, game) {
              const ratio = 1 + game.getEffect("cryostationStorageBonus");
              self.effects = {
                woodMax: 200000 * ratio,
                mineralsMax: 200000 * ratio,
                coalMax: 25000 * ratio,
                ironMax: 50000 * ratio,
                titaniumMax: 7500 * ratio,
                //"oilMax"        : 25000 * ratio,
                oilMax: 7500 * ratio,
                uraniumMax: 5000 * ratio,
                unobtainiumMax: 750 * ratio,
              };
            },
            unlockScheme: {
              name: "arctic",
              threshold: 10,
            },
          },
        ],
      },
      {
        name: "kairo",
        label: $I("space.planet.kairo.label"),
        routeDays: 5000,
        buildings: [
          {
            name: "spaceBeacon",
            label: $I("space.planet.kairo.spaceBeacon.label"),
            description: $I("space.planet.kairo.spaceBeacon.desc"),
            unlocked: false,
            priceRatio: 1.15,
            prices: [
              { name: "antimatter", val: 50 },
              { name: "starchart", val: 25000 },
              { name: "alloy", val: 25000 },
              { name: "kerosene", val: 7500 },
            ],
            effects: {
              scienceMax: 25000,
              starchartPerTickBaseSpace: 0.025,
              relicPerDay: 0,
            },
            action: function (self, game) {
              const rPerDay = game.getEffect("beaconRelicsPerDay");
              let rrBoost =
                1 +
                game.getEffect("relicRefineRatio") *
                  game.religion.getZU("blackPyramid").getEffectiveValue(game) *
                  0.1; //10% per BP * BN combo

              //lol
              const amMax = game.resPool.get("antimatter").maxValue;
              if (amMax < 5000) {
                rrBoost = rrBoost * (amMax / 5000);
                //todo: consider boosting relic stations is over 5000
              }

              const entBoost =
                1 +
                game.space.getBuilding("entangler").effects["hashRateLevel"] *
                  0.25; //25% per entangler hashrate

              self.effects = {
                scienceMax: 25000 * (1 + game.getEffect("spaceScienceRatio")),
                starchartPerTickBaseSpace: 0.025,
                relicPerDay: rPerDay * rrBoost * entBoost,
              };
            },
          },
        ],
      },
      {
        name: "yarn",
        label: $I("space.planet.yarn.label"),
        routeDays: 3800,
        buildings: [
          {
            name: "terraformingStation",
            label: $I("space.planet.yarn.terraformingStation.label"),
            description: $I("space.planet.yarn.terraformingStation.desc"),
            unlocked: false,
            priceRatio: 1.25,
            prices: [
              { name: "uranium", val: 5000 },
              { name: "antimatter", val: 25 },
              { name: "kerosene", val: 5000 },
            ],
            tooltipNameMobile: true,
            requiredTech: ["terraformation"],
            effects: {
              maxKittens: 1,
            },
            updateEffects: function (self, game) {
              self.effects["maxKittens"] =
                1 + game.getEffect("terraformingMaxKittensRatio");
            },
            action: function (self, game) {
              self.updateEffects(self, game);
            },
            unlocks: {
              tabs: ["village"],
            },
            breakIronWill: true,
          },
          {
            name: "hydroponics",
            label: $I("space.planet.yarn.hydroponics.label"),
            description: $I("space.planet.yarn.hydroponics.desc"),
            unlocked: false,
            priceRatio: 1.15,
            prices: [
              { name: "unobtainium", val: 1 },
              { name: "kerosene", val: 500 },
            ],
            requiredTech: ["hydroponics"],
            effects: {
              catnipRatio: 0.025,
              catnipMaxRatio: 0.1,
              terraformingMaxKittensRatio: 0,
            },
            // TODO Actually "action" is almost always just updating effects (unclear from the name), better separate the 2 concerns: update effects (can be done several times per tick) and perform specific action (only once per tick!)
            // TODO Separation of concerns currently done only for AI Core, Time Boilers and Hydroponics (REQUIRED by non-proportional effect!), will be systematized later
            updateEffects: function (self, game) {
              // 0 HP = +0%
              // 100 HP = +100%
              // 300 HP = +200%
              self.effects["terraformingMaxKittensRatio"] =
                game.getUnlimitedDR(self.on, 100) / self.on;
              // Reset each tick because of cycle effect (from Yarn and Piscine) being applied continuously, due to presence of method "action"
              self.effects["catnipRatio"] = 0.025;
            },
            action: function (self, game) {
              self.updateEffects(self, game);
            },
          },
        ],
      },
      {
        name: "umbra",
        label: $I("space.planet.umbra.label"),
        routeDays: 7500,
        buildings: [
          {
            name: "hrHarvester",
            label: $I("space.planet.umbra.hrHarvester.label"),
            description: $I("space.planet.umbra.hrHarvester.desc"),
            unlocked: true,
            priceRatio: 1.15,
            prices: [
              { name: "antimatter", val: 1250 },
              { name: "relic", val: 25 },
            ],
            effects: {
              energyProduction: 1,
            },
            calculateEffects: function (self, game) {
              let yearBonus = game.calendar.darkFutureYears();
              if (yearBonus < 0) {
                yearBonus = 0;
              }

              self.effects["energyProduction"] =
                (1 + game.getUnlimitedDR(yearBonus, 0.075) * 0.01) *
                (1 + game.getEffect("umbraBoostRatio"));
            },
          },
          {
            name: "navigationRelay",
            label: $I("space.planet.umbra.navigationRelay.label"),
            description: $I("space.planet.umbra.navigationRelay.desc"),
            unlocked: false,
            requiredTech: false,
            priceRatio: 1.2,
            prices: [
              { name: "titanium", val: 50000 }, // TBD
              { name: "concrate", val: 5000 },
            ],
            effects: {}, // TBD
          },
          {
            name: "spaceShuttle",
            label: $I("space.planet.umbra.spaceShuttle.label"),
            description: $I("space.planet.umbra.spaceShuttle.desc"),
            unlocked: false,
            requiredTech: false,
            priceRatio: 1.15,
            prices: [
              { name: "antimatter", val: 50 }, // TBD
              { name: "eludium", val: 500 },
            ],
            effects: {}, // TBD
          },
        ],
      },
      {
        name: "charon",
        label: $I("space.planet.charon.label"),
        routeDays: 25000,
        buildings: [
          {
            name: "entangler",
            label: $I("space.planet.charon.entangler.label"),
            description: $I("space.planet.charon.entangler.desc"),
            unlocked: false,
            priceRatio: 1.15,
            prices: [
              { name: "antimatter", val: 5250 },
              { name: "relic", val: 1250 },
              { name: "eludium", val: 5000 },
            ],
            requiredTech: ["quantumCryptography"],
            effects: {
              gflopsConsumption: 0.1,
              hashrate: 0,
              hashRateLevel: 0,
              nextHashLevelAt: 0,
              hrProgress: 0,
              energyConsumption: 25,
            },
            action: function (self, game) {
              let gflopsPerTick = self.effects["gflopsConsumption"] * self.on;
              if (
                game.resPool.get("gflops").value < gflopsPerTick &&
                game.resPool.get("gflops").value > 0
              ) {
                gflopsPerTick = game.resPool.get("gflops").value;
              }

              if (game.resPool.get("gflops").value != 0) {
                game.resPool.addResEvent("gflops", -gflopsPerTick);
                game.resPool.addResEvent("hashrates", gflopsPerTick);
              }

              const hr = game.resPool.get("hashrates").value,
                difficulty = 1000,
                rate = 1.6;

              self.effects["hashrate"] = hr;
              self.effects["nextHashLevelAt"] =
                difficulty * Math.pow(rate, self.effects["hashRateLevel"] + 1);
              self.effects["hrProgress"] =
                hr /
                (difficulty *
                  Math.pow(rate, self.effects["hashRateLevel"] + 1));
              if (hr > difficulty) {
                self.effects["hashRateLevel"] = Math.floor(
                  Math.log(hr / difficulty) / Math.log(rate),
                );
              } else {
                self.effects["hashRateLevel"] = 0;
              }
              self.effects["gflopsConsumption"] = 0.1;

              //Hide all hash-related things from the tooltip if we don't have any hashes:
              if (hr == 0) {
                self.effects["hashrate"] = 0;
                self.effects["nextHashLevelAt"] = 0;
                self.effects["hrProgress"] = 0;
                self.effects["hashRateLevel"] = 0;
              }
            },
          },
        ],
      },
      {
        name: "centaurusSystem",
        label: $I("space.planet.centaurusSystem.label"),
        routeDays: 120000,
        buildings: [
          {
            name: "tectonic",
            label: $I("space.planet.centaurusSystem.tectonic.label"),
            description: $I("space.planet.centaurusSystem.tectonic.desc"),
            unlocked: false,
            priceRatio: 1.25,
            prices: [
              { name: "antimatter", val: 500 },
              { name: "thorium", val: 75000 },
            ],
            requiredTech: ["terraformation"],
            effects: {
              energyProduction: 0,
            },
            calculateEffects: function (self, game) {
              self.effects = {
                energyProduction: 25 * (1 + game.getEffect("tectonicBonus")),
              };
            },
          },
          {
            name: "moltenCore",
            label: $I("space.planet.centaurusSystem.moltenCore.label"),
            description: $I("space.planet.centaurusSystem.moltenCore.desc"),
            unlocked: false,
            priceRatio: 1.25,
            prices: [
              { name: "uranium", val: 5000000 },
              { name: "science", val: 25000000 },
            ],
            effects: {
              tectonicBonus: 0.05,
            },
            requiredTech: ["exogeophysics"],
          },
        ],
      },
      {
        name: "furthestRing",
        label: $I("space.planet.furthestRing.label"),
        routeDays: 725000000,
        buildings: [
          //TBD
        ],
      },
    ];

    //============================================================================

    this.game = game;
    this.metaCache = {};
    this.registerMeta("stackable", this.programs, null);
    for (const i in this.planets) {
      const planet = this.planets[i];
      this.registerMeta(false, planet.buildings, {
        getEffect: function (building, effectName) {
          if (!building.effects) {
            return 0;
          } else {
            //There are 4 specially calculated effects that aren't supposed to be multiplied by the number of buildings,
            //because they're properties of the building category as a whole, not any individual building.
            if (
              effectName === "hashrate" ||
              effectName === "hashRateLevel" ||
              effectName === "nextHashLevelAt" ||
              effectName === "hrProgress"
            ) {
              //For these 4 specially calculated effects, don't multiply by building.on and don't apply spaceRatio.
              return building.effects[effectName];
            }
            //Else, this isn't one of the special effects, so compute it normally.
            const spaceRatio =
              effectName == "spaceRatio" &&
              game.resPool.energyCons > game.resPool.energyProd
                ? game.resPool.getEnergyDelta()
                : 1;
            return building.effects[effectName] * building.on * spaceRatio;
          }
        },
      });
    }
    // Keep default route days to reset state after reset or load
    for (const i in this.planets) {
      this.planets[i].routeDaysDefault = this.planets[i].routeDays;
    }
    this.setEffectsCachedExisting();

    // Cache spaceBuildingsMap
    for (let i = 0; i < this.planets.length; i++) {
      const spaceBuildings = this.planets[i].buildings.map(function (building) {
        return building.name;
      });
      for (let j = 0; j < spaceBuildings.length; j++) {
        this.spaceBuildingsMap.push(spaceBuildings[j]);
      }
    }
  }

  onPolicyResearched(name) {
    const buildings = policySensitiveSpaceBuildings[name];
    if (!buildings) {
      return;
    }
    this.game.updateCaches();
    for (const bldName of buildings) {
      const bld = this.getBuilding(bldName);
      bld.calculateEffects(bld, this.game);
      this.game.calendar.cycleEffectsBasics(bld.effects, bld.name);
    }
    this.game.updateCaches();
  }

  onBuildingChanged(name) {
    const buildings = buildingSensitiveSpaceBuildings[name];
    if (!buildings) {
      return;
    }
    this.game.updateCaches();
    for (const bldName of buildings) {
      const bld = this.getBuilding(bldName);
      if (bld.calculateEffects || bld.updateEffects) {
        if (bld.calculateEffects) {
          bld.calculateEffects(bld, this.game);
        } else {
          bld.updateEffects(bld, this.game);
        }
        this.game.calendar.cycleEffectsBasics(bld.effects, bld.name);
      }
      if (bld.unlockScheme && bld.val >= bld.unlockScheme.threshold) {
        this.game.ui.unlockScheme(bld.unlockScheme.name);
      }
    }
    this.game.updateCaches();
  }

  onTranscendenceUpgradeChanged(name) {
    const buildings = transcendenceUpgradeSensitiveSpaceBuildings[name];
    if (!buildings) {
      return;
    }
    this.game.updateCaches();
    for (const bldName of buildings) {
      const bld = this.getBuilding(bldName);
      if (bld.calculateEffects || bld.updateEffects) {
        if (bld.calculateEffects) {
          bld.calculateEffects(bld, this.game);
        } else {
          bld.updateEffects(bld, this.game);
        }
        this.game.calendar.cycleEffectsBasics(bld.effects, bld.name);
      }
      if (bld.unlockScheme && bld.val >= bld.unlockScheme.threshold) {
        this.game.ui.unlockScheme(bld.unlockScheme.name);
      }
    }
    this.game.updateCaches();
  }

  onZigguratUpgradeChanged(name) {
    const buildings = zigguratUpgradeSensitiveSpaceBuildings[name];
    if (!buildings) {
      return;
    }
    this.game.updateCaches();
    for (const bldName of buildings) {
      const bld = this.getBuilding(bldName);
      if (bld.calculateEffects || bld.updateEffects) {
        if (bld.calculateEffects) {
          bld.calculateEffects(bld, this.game);
        } else {
          bld.updateEffects(bld, this.game);
        }
        this.game.calendar.cycleEffectsBasics(bld.effects, bld.name);
      }
      if (bld.unlockScheme && bld.val >= bld.unlockScheme.threshold) {
        this.game.ui.unlockScheme(bld.unlockScheme.name);
      }
    }
    this.game.updateCaches();
  }

  onPactChanged(name) {
    const buildings = pactSensitiveSpaceBuildings[name];
    if (!buildings) {
      return;
    }
    this.game.updateCaches();
    for (const bldName of buildings) {
      const bld = this.getBuilding(bldName);
      if (bld.calculateEffects || bld.updateEffects) {
        if (bld.calculateEffects) {
          bld.calculateEffects(bld, this.game);
        } else {
          bld.updateEffects(bld, this.game);
        }
        this.game.calendar.cycleEffectsBasics(bld.effects, bld.name);
      }
      if (bld.unlockScheme && bld.val >= bld.unlockScheme.threshold) {
        this.game.ui.unlockScheme(bld.unlockScheme.name);
      }
    }
    this.game.updateCaches();
  }

  onVoidSpaceUpgradeChanged(name) {
    const buildings = voidSpaceUpgradeSensitiveSpaceBuildings[name];
    if (!buildings) {
      return;
    }
    this.game.updateCaches();
    for (const bldName of buildings) {
      const bld = this.getBuilding(bldName);
      if (bld.calculateEffects || bld.updateEffects) {
        if (bld.calculateEffects) {
          bld.calculateEffects(bld, this.game);
        } else {
          bld.updateEffects(bld, this.game);
        }
        this.game.calendar.cycleEffectsBasics(bld.effects, bld.name);
      }
      if (bld.unlockScheme && bld.val >= bld.unlockScheme.threshold) {
        this.game.ui.unlockScheme(bld.unlockScheme.name);
      }
    }
    this.game.updateCaches();
  }

  onSpaceBuildingChanged(name) {
    const buildings = spaceBuildingSensitiveSpaceBuildings[name];
    if (!buildings) {
      return;
    }
    this.game.updateCaches();
    for (const bldName of buildings) {
      const bld = this.getBuilding(bldName);
      if (bld.calculateEffects || bld.updateEffects) {
        if (bld.calculateEffects) {
          bld.calculateEffects(bld, this.game);
        } else {
          bld.updateEffects(bld, this.game);
        }
        this.game.calendar.cycleEffectsBasics(bld.effects, bld.name);
      }
      if (bld.unlockScheme && bld.val >= bld.unlockScheme.threshold) {
        this.game.ui.unlockScheme(bld.unlockScheme.name);
      }
    }
    this.game.updateCaches();
  }

  resetState() {
    for (let i = 0; i < this.programs.length; i++) {
      const program = this.programs[i];

      program.unlocked = program.name == "orbitalLaunch";
      program.noStackable = true;

      this.resetStateStackable(program);
    }

    for (let i = 0; i < this.planets.length; i++) {
      const planet = this.planets[i];
      planet.unlocked = false;
      planet.reached = false;
      planet.routeDays = planet.routeDaysDefault;

      if (planet.buildings) {
        for (let j = 0; j < planet.buildings.length; j++) {
          const bld = planet.buildings[j];
          bld.unlocked = false;

          this.resetStateStackable(bld);
        }
      }
    }

    this.hideResearched = false;
  }

  save(saveData) {
    const planets = this.filterMetadata(this.planets, [
      "name",
      "buildings",
      "reached",
      "unlocked",
      "routeDays",
    ]);

    for (let i = 0; i < planets.length; i++) {
      const planet = planets[i];
      if (planet.buildings) {
        planet.buildings = this.filterMetadata(
          /** @type {SpaceBuilding[]} */ (planet.buildings),
          ["name", "val", "on", "unlocked"],
        );
      }
    }

    saveData.space = {
      hideResearched: this.hideResearched,
      programs: this.filterMetadata(this.programs, [
        "name",
        "val",
        "on",
        "unlocked",
      ]),
      planets: planets,
    };
  }

  load(saveData) {
    if (!saveData.space) {
      return;
    }

    this.hideResearched = saveData.space.hideResearched || false;
    this.loadMetadata(this.programs, saveData.space.programs, "programs");
    this.loadMetadata(this.planets, saveData.space.planets, "planets");

    //TODO: move to some common method?
    for (let i = this.programs.length - 1; i >= 0; i--) {
      const program = this.programs[i];
      if (program.val && program.unlocks) {
        this.game.unlock(program.unlocks);
      }
    }

    for (let i = this.planets.length - 1; i >= 0; i--) {
      const planet = this.planets[i];
      if (planet.buildings) {
        for (let j = planet.buildings.length - 1; j >= 0; j--) {
          const bld = planet.buildings[j];
          if (bld.val && bld.unlocks) {
            this.game.unlock(bld.unlocks);
          }
        }
      }
    }
  }

  update() {
    for (const i in this.planets) {
      const planet = this.planets[i];

      if (!planet.reached && planet.unlocked) {
        if (planet.routeDays > 0) {
          const routeSpeed =
            this.game.getEffect("routeSpeed") != 0
              ? this.game.getEffect("routeSpeed")
              : 1;
          planet.routeDays -= routeSpeed / this.game.calendar.ticksPerDay;
        } else {
          planet.routeDays = 0;
          planet.reached = true;
          this.game.time.queue.unlockQueueSource("spaceBuilding");
          this.game.msg($I("space.newplanet.log.msg"), "important");
        }
      }

      for (const j in planet.buildings) {
        const bld = planet.buildings[j];

        if (!bld.unlocked && planet.reached) {
          if (typeof bld.requiredTech == "undefined") {
            bld.unlocked = true;
          } else if (bld.requiredTech) {
            let isUnlocked = true;
            for (let i = bld.requiredTech.length - 1; i >= 0; i--) {
              const tech = this.game.science.get(bld.requiredTech[i]);
              if (!tech.researched) {
                isUnlocked = false;
              }
            }
            bld.unlocked = isUnlocked;
          }
        }

        if (bld.action && (bld.val > 0 || bld.name == "entangler")) {
          //Entanglers need to update hashrate level if we import a save that has 0 of them
          const amt = bld.action(bld, this.game);
          if (typeof amt != "undefined") {
            bld.lackResConvert = amt != 1 && bld.on != 0;
          }
          this.game.calendar.cycleEffectsBasics(bld.effects, bld.name);
        }
      }
    }

    for (let i = 0; i < this.programs.length; i++) {
      const program = this.programs[i];

      if (program.val > 0 && !program.on) {
        if (program.unlocks && program.unlocks.planet) {
          const planet = this.getPlanet(program.unlocks.planet[0]);
          if (planet && planet.reached) {
            program.on = 1;
          }
        } else {
          program.on = 1; //just set on if no corresponding planet
        }
      }
    }
  }

  fastforward(daysOffset) {
    const times = daysOffset * this.game.calendar.ticksPerDay;
    for (const i in this.planets) {
      const planet = this.planets[i];

      if (!planet.reached && planet.unlocked) {
        if (planet.routeDays > 0) {
          const routeSpeed =
            this.game.getEffect("routeSpeed") != 0
              ? this.game.getEffect("routeSpeed")
              : 1;
          planet.routeDays -=
            (times * routeSpeed) / this.game.calendar.ticksPerDay;
        }
      }
    }

    const entangler = this.getBuilding("entangler");

    const existingGFlops = this.game.resPool.get("gflops").value;
    const gflopsPerTick = entangler.effects.gflopsConsumption * entangler.on;
    const gflopsAttemptConsume = gflopsPerTick * times;

    const gflopsConsume = Math.min(existingGFlops, gflopsAttemptConsume);
    if (gflopsConsume <= 0) {
      return;
    }

    this.game.resPool.addResEvent("gflops", -gflopsConsume);
    this.game.resPool.addResEvent("hashrates", gflopsConsume);
  }

  getProgram(name) {
    if (this.metaCache[name]) {
      return this.metaCache[name];
    }

    for (let i = this.programs.length - 1; i >= 0; i--) {
      const program = this.programs[i];
      if (program.name == name) {
        this.metaCache[name] = program;
        return program;
      }
    }
  }

  getBuilding(name) {
    if (this.metaCache[name]) {
      return this.metaCache[name];
    }

    for (let i = this.planets.length - 1; i >= 0; i--) {
      const planet = this.planets[i];
      if (planet.buildings) {
        for (let j = planet.buildings.length - 1; j >= 0; j--) {
          const bld = planet.buildings[j];
          if (bld.name == name) {
            this.metaCache[name] = bld;
            return bld;
          }
        }
      }
    }
  }

  /** @returns {Planet | undefined} */
  getPlanet(name) {
    return this.getMeta(name, this.planets);
  }

  /**
   * This method is probably slow as hell, revisit it
   */
  getAutoProductionRatio(useTransferBonus) {
    let ratio = 1 + this.game.getEffect("spaceRatio");
    if (useTransferBonus) {
      ratio *=
        1 +
        (this.game.bld.getAutoProductionRatio(false, 0.05) - 1) *
          this.game.getEffect("prodTransferBonus");
    }

    if (this.game.workshop.get("spaceManufacturing").researched) {
      const factory = this.game.bld.get("factory");
      ratio *= 1 + factory.on * factory.effects["craftRatio"] * 0.75;
    }
    return ratio;
  }

  unlockAll() {
    for (const i in this.planets) {
      this.planets[i].unlocked = true;
    }

    for (const i in this.programs) {
      this.programs[i].unlocked = true;
    }
    this.game.msg("All space upgrades are unlocked");
  }
  getEffect(effectName) {
    let effect = 0;
    for (let i = 0; i < this.meta.length; i++) {
      const effectMeta = this.getMetaEffect(effectName, this.meta[i]);
      effect += effectMeta;
    }
    return effect;
  }

  undo(data) {
    if (data.action === "build") {
      const bld = this.getBuilding(data.metaId);
      const props = {
        id: bld.name,
        name: bld.label,
        description: bld.description,
        building: bld.name,
      };
      props.controller = new classes.ui.space.PlanetBuildingBtnController(
        this.game,
      );
      const model = props.controller.fetchModel(props);
      model.refundPercentage = 1.0; //full refund for undo
      props.controller.sellInternal(
        model,
        model.metadata.val - data.val,
        false /*requireSellLink*/,
      );
    } else if (data.action === "sell") {
      const bld = this.getBuilding(data.metaId);
      const props = {
        id: bld.name,
        name: bld.label,
        description: bld.description,
        building: bld.name,
      };
      props.controller = new classes.ui.space.PlanetBuildingBtnController(
        this.game,
      );
      const model = props.controller.fetchModel(props);

      //The meat of the function: un-sell the buildings.
      //Since buildings are sold for a 50% refund, we need to un-refund everything
      for (let i = 0; i < data.val; i += 1) {
        props.controller.incrementValue(model);
        props.controller.payPriceForUndoRefund(model);
      }
      this.game.render();
    }
  }
}

registerClass("classes.managers.SpaceManager", SpaceManager);
