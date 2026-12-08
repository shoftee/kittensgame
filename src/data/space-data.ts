import type { RowState } from "./row-state";

type SpaceBuildingState = RowState<SpaceBuilding, "updateEffects">;

interface SpaceBuildingDef extends SpaceBuilding {
  action?(self: SpaceBuildingState, game: GamePage): void;
  updateEffects?(self: SpaceBuildingState, game: GamePage): void;
  calculateEffects?(self: SpaceBuildingState, game: GamePage): void;
}

interface PlanetDef extends Planet {
  buildings?: SpaceBuildingDef[];
}

interface SpaceUpgradeDef extends SpaceUpgradeMetadata {
  calculateEffects?(self: RowState<SpaceUpgradeMetadata>, game: GamePage): void;
}

class SpaceData {
  static createPrograms(): SpaceUpgradeDef[] {
    return [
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
  }

  static createPlanets(): PlanetDef[] {
    return [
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
              const effects: Record<string, number> = {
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
              const effects: Record<string, number> = {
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
              const effects: Record<string, number> = {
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
                      1 +
                      (game.bld.get("aiCore").on as number) *
                        0.1 *
                        aiBasesModifier;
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
              const effects: Record<string, number> = {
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
                  100 *
                  (1 +
                    (game.space.getBuilding("heatsink").val as number) * 0.02),
                energyConsumption:
                  50 *
                  (1 +
                    (game.space.getBuilding("heatsink").val as number) * 0.01),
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
                  (
                    game.religion.getZU("blackPyramid")
                      .getEffectiveValue as NonNullable<
                      ZigguratUpgradeMetadata["getEffectiveValue"]
                    >
                  )(game) *
                  0.1; //10% per BP * BN combo

              //lol
              const amMax = game.resPool.get("antimatter").maxValue;
              if (amMax < 5000) {
                rrBoost = rrBoost * (amMax / 5000);
                //todo: consider boosting relic stations is over 5000
              }

              const entBoost =
                1 +
                (
                  game.space.getBuilding("entangler").effects as Record<
                    string,
                    number
                  >
                )["hashRateLevel"] *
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
  }
}

window.SpaceData = SpaceData;

export default SpaceData;
