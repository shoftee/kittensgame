import { resolveText, type TextEntry } from "./text";

interface BuildingTextEntry extends TextEntry {
  stages?: TextEntry[];
}

const buildingTexts: Partial<Record<BuildingName, BuildingTextEntry>> = {
  field: {
    label: $I("buildings.field.label"),
    description: $I("buildings.field.desc"),
    flavor: $I("buildings.field.flavor"),
  },
  pasture: {
    stages: [
      {
        label: $I("buildings.pasture.label"),
        description: $I("buildings.pasture.desc"),
        flavor: $I("buildings.pasture.flavor"),
      },
      {
        label: $I("buildings.solarfarm.label"),
        description: $I("buildings.solarfarm.desc"),
      },
    ],
  },
  aqueduct: {
    stages: [
      {
        label: $I("buildings.aqueduct.label"),
        description: $I("buildings.aqueduct.desc"),
        flavor: $I("buildings.aqueduct.flavor"),
      },
      {
        label: $I("buildings.hydroplant.label"),
        description: $I("buildings.hydroplant.desc"),
      },
    ],
  },
  hut: {
    label: $I("buildings.hut.label"),
    description: $I("buildings.hut.desc"),
    flavor: $I("buildings.hut.flavor"),
  },
  logHouse: {
    label: $I("buildings.logHouse.label"),
    description: $I("buildings.logHouse.desc"),
    flavor: $I("buildings.logHouse.flavor"),
  },
  mansion: {
    label: $I("buildings.mansion.label"),
    description: $I("buildings.mansion.desc"),
    flavor: $I("buildings.mansion.flavor"),
  },
  library: {
    stages: [
      {
        label: $I("buildings.library.label"),
        description: $I("buildings.library.desc"),
        flavor: $I("buildings.library.flavor"),
      },
      {
        label: $I("buildings.dataCenter.label"),
        description: $I("buildings.dataCenter.desc"),
      },
    ],
  },
  academy: {
    label: $I("buildings.academy.label"),
    description: $I("buildings.academy.desc"),
    flavor: $I("buildings.academy.flavor"),
  },
  observatory: {
    label: $I("buildings.observatory.label"),
    description: $I("buildings.observatory.desc"),
    flavor: $I("buildings.observatory.flavor"),
  },
  biolab: {
    label: $I("buildings.biolab.label"),
    description: $I("buildings.biolab.desc"),
    flavor: $I("buildings.biolab.flavor"),
  },
  barn: {
    label: $I("buildings.barn.label"),
    description: $I("buildings.barn.desc"),
    flavor: $I("buildings.barn.flavor"),
  },
  warehouse: {
    stages: [
      {
        label: $I("buildings.warehouse.label"),
        description: $I("buildings.warehouse.desc"),
        flavor: $I("buildings.warehouse.flavor"),
      },
      {
        label: $I("buildings.spaceport.label"),
        description: (game) =>
          game.workshop.get("freightfulExchange").researched
            ? $I("buildings.spaceport.desc") +
              "<br>" +
              $I("buildings.spaceport.desc.automation")
            : $I("buildings.spaceport.desc"),
        flavor: $I("buildings.spaceport.flavor"),
      },
    ],
  },
  harbor: {
    label: $I("buildings.harbor.label"),
    description: $I("buildings.harbor.desc"),
    flavor: $I("buildings.harbor.flavor"),
  },
  mine: {
    label: $I("buildings.mine.label"),
    description: $I("buildings.mine.desc"),
    flavor: $I("buildings.mine.flavor"),
  },
  quarry: {
    label: $I("buildings.quarry.label"),
    description: $I("buildings.quarry.desc"),
    flavor: $I("buildings.quarry.flavor"),
  },
  smelter: {
    label: $I("buildings.smelter.label"),
    description: $I("buildings.smelter.desc"),
    flavor: $I("buildings.smelter.flavor"),
  },
  calciner: {
    label: $I("buildings.calciner.label"),
    description: (game) => {
      const steelRatio = game.getEffect("calcinerSteelRatio");
      if (steelRatio == 0) {
        return $I("buildings.calciner.desc");
      }
      return (
        $I("buildings.calciner.desc") +
        "<br>" +
        $I("buildings.calciner.desc.automation", [(100 * steelRatio).toFixed()])
      );
    },
  },
  steamworks: {
    label: $I("buildings.steamworks.label"),
    description: (game) =>
      game.workshop.get("factoryAutomation").researched
        ? $I("buildings.steamworks.desc") +
          "<br>" +
          $I("buildings.steamworks.desc.automation")
        : $I("buildings.steamworks.desc"),
    flavor: $I("buildings.steamworks.flavor"),
  },
  magneto: {
    label: $I("buildings.magneto.label"),
    description: (game) => {
      const base = $I("buildings.magneto.desc");
      const magneto = game.bld.get("magneto");
      const maxPhantoms = magneto.getMaxPhantoms
        ? magneto.getMaxPhantoms(magneto, game)
        : 0;
      return maxPhantoms > 0
        ? base + "<br>" + $I("buildings.magneto.phantoms", [maxPhantoms])
        : base;
    },
  },
  lumberMill: {
    label: $I("buildings.lumberMill.label"),
    description: $I("buildings.lumberMill.desc"),
    flavor: $I("buildings.lumberMill.flavor"),
  },
  oilWell: {
    label: $I("buildings.oilWell.label"),
    description: (game) =>
      game.workshop.get("pumpjack").researched
        ? $I("buildings.oilWell.desc") +
          "<br>" +
          $I("buildings.oilWell.desc.automation")
        : $I("buildings.oilWell.desc"),
    flavor: $I("buildings.oilWell.flavor"),
  },
  workshop: {
    label: $I("buildings.workshop.label"),
    description: $I("buildings.workshop.desc"),
    flavor: $I("buildings.workshop.flavor"),
  },
  factory: {
    label: $I("buildings.factory.label"),
    description: (game) =>
      game.workshop.get("carbonSequestration").researched
        ? $I("buildings.factory.desc") +
          "<br>" +
          $I("buildings.factory.desc.automation")
        : $I("buildings.factory.desc"),
  },
  reactor: {
    label: $I("buildings.reactor.label"),
    description: (game) =>
      game.workshop.get("thoriumReactors").researched
        ? $I("buildings.reactor.desc") +
          "<br>" +
          $I("buildings.reactor.desc.automation")
        : $I("buildings.reactor.desc"),
    flavor: $I("buildings.reactor.flavor"),
  },
  accelerator: {
    label: $I("buildings.accelerator.label"),
    description: (game) =>
      game.workshop.get("energyRifts").researched
        ? $I("buildings.accelerator.desc") +
          "<br>" +
          $I("buildings.accelerator.desc2")
        : $I("buildings.accelerator.desc"),
    flavor: $I("buildings.accelerator.flavor"),
  },
  tradepost: {
    label: $I("buildings.tradepost.label"),
    description: $I("buildings.tradepost.desc"),
    flavor: $I("buildings.tradepost.flavor"),
  },
  mint: {
    label: $I("buildings.mint.label"),
    description: $I("buildings.mint.desc"),
  },
  brewery: {
    label: $I("buildings.brewery.label"),
    description: $I("buildings.brewery.desc"),
    flavor: $I("buildings.brewery.flavor"),
  },
  amphitheatre: {
    stages: [
      {
        label: $I("buildings.amphitheatre.label"),
        description: $I("buildings.amphitheatre.desc"),
        flavor: $I("buildings.amphitheatre.flavor"),
      },
      {
        label: $I("buildings.broadcasttower.label"),
        description: $I("buildings.broadcasttower.desc"),
      },
    ],
  },
  chapel: {
    label: $I("buildings.chapel.label"),
    description: (game) =>
      game.challenges.isActive("atheism")
        ? $I("buildings.chapel.desc.atheism")
        : $I("buildings.chapel.desc"),
  },
  temple: {
    label: $I("buildings.temple.label"),
    description: (game) =>
      game.challenges.isActive("atheism")
        ? $I("buildings.temple.desc.atheism")
        : $I("buildings.temple.desc"),
    flavor: (game) =>
      game.challenges.isActive("atheism")
        ? $I("buildings.temple.flavor.atheism")
        : $I("buildings.temple.flavor"),
  },
  unicornPasture: {
    label: $I("buildings.unicornPasture.label"),
    description: $I("buildings.unicornPasture.desc"),
    flavor: $I("buildings.unicornPasture.flavor"),
  },
  ziggurat: {
    label: $I("buildings.ziggurat.label"),
    description: $I("buildings.ziggurat.desc"),
  },
  chronosphere: {
    label: $I("buildings.chronosphere.label"),
    description: $I("buildings.chronosphere.desc"),
  },
  aiCore: {
    label: $I("buildings.aicore.label"),
    description: $I("buildings.aicore.desc"),
    flavor: $I("buildings.aicore.flavor"),
  },
  zebraOutpost: {
    label: $I("buildings.zebraOutpost.label"),
    description: $I("buildings.zebraOutpost.desc"),
  },
  zebraWorkshop: {
    label: $I("buildings.zebraWorkshop.label"),
    description: $I("buildings.zebraWorkshop.desc"),
  },
  zebraForge: {
    label: $I("buildings.zebraForge.label"),
    description: $I("buildings.zebraForge.desc"),
  },
  stasisPod: {
    label: $I("buildings.stasisPod.label"),
    description: $I("buildings.stasisPod.desc"),
  },
  ivoryTemple: {
    label: $I("buildings.ivoryTemple.label"),
    description: $I("buildings.ivoryTemple.desc"),
  },
};

type BuildingsResolver = (game: GamePage) => BuildingName[];

interface BuildingGroupDef {
  name: BuildingGroupName;
  buildings: BuildingName[] | BuildingsResolver;
}

const buildingGroups: BuildingGroupDef[] = [
  {
    name: "food",
    buildings: ["field", "pasture", "aqueduct"],
  },
  {
    name: "population",
    buildings: ["hut", "logHouse", "mansion"],
  },
  {
    name: "science",
    buildings: ["library", "academy", "observatory", "biolab"],
  },
  {
    name: "storage",
    buildings: (game) =>
      game.workshop.get("energyRifts").researched
        ? ["barn", "warehouse", "harbor", "accelerator"]
        : ["barn", "warehouse", "harbor"],
  },
  {
    name: "resource",
    buildings: ["mine", "quarry", "lumberMill", "oilWell", "accelerator"],
  },
  {
    name: "industry",
    buildings: [
      "steamworks",
      "magneto",
      "smelter",
      "calciner",
      "factory",
      "reactor",
    ],
  },
  {
    name: "culture",
    buildings: ["amphitheatre", "chapel", "temple", "ziggurat"],
  },
  {
    name: "other",
    buildings: ["workshop", "tradepost", "mint", "unicornPasture", "brewery"],
  },
  {
    name: "megastructures",
    buildings: ["ziggurat", "chronosphere", "aiCore"],
  },
  {
    name: "zebraBuildings",
    buildings: [
      "zebraOutpost",
      "zebraWorkshop",
      "zebraForge",
      "ivoryTemple",
      "stasisPod",
    ],
  },
];

// Canonical order of the buildings,
// Buildings missing from this list are rendered last
const buildingsOrder: BuildingName[] = [
  "field",
  "pasture",
  "aqueduct",
  "hut",
  "logHouse",
  "mansion",
  "library",
  "academy",
  "observatory",
  "biolab",
  "barn",
  "warehouse",
  "harbor",
  "mine",
  "quarry",
  "lumberMill",
  "oilWell",
  "accelerator",
  "steamworks",
  "magneto",
  "smelter",
  "calciner",
  "factory",
  "reactor",
  "amphitheatre",
  "chapel",
  "temple",
  "workshop",
  "tradepost",
  "mint",
  "unicornPasture",
  "brewery",
  "aiCore",
  "chronosphere",
  "ziggurat",
  "zebraOutpost",
  "zebraWorkshop",
  "zebraForge",
  "ivoryTemple",
  "stasisPod",
];

const groupTitles: Record<BuildingGroupName, string> = {
  food: $I("buildings.group.food"),
  population: $I("buildings.group.population"),
  science: $I("buildings.group.science"),
  storage: $I("buildings.group.storage"),
  resource: $I("buildings.group.resource"),
  industry: $I("buildings.group.industry"),
  culture: $I("buildings.group.culture"),
  other: $I("buildings.group.other"),
  megastructures: $I("buildings.group.megastructures"),
  zebraBuildings: $I("buildings.group.zebraBuildings"),
};

const filterTitles: Record<BuildingFilterName, string> = {
  all: $I("ui.filter.all"),
  available: $I("ui.filter.available"),
  allEnabled: $I("ui.filter.enabled"),
  togglable: $I("ui.filter.togglable"),
  iw: $I("ui.filter.ironWill"),
};

function currentText(
  name: BuildingName,
  stage?: number,
): TextEntry | undefined {
  const entry = buildingTexts[name];
  if (!entry) {
    return undefined;
  }
  if (entry.stages) {
    return entry.stages[stage ?? 0] ?? entry;
  }
  return entry;
}

type BuildingState = Building &
  Required<
    Pick<
      Building,
      | "on"
      | "val"
      | "effects"
      | "effectsCalculated"
      | "stages"
      | "stage"
      | "calculateEnergyProduction"
      | "basicProductionCalculation"
      | "steelProductionCalculation"
      | "getMaxPhantoms"
      | "updateEffects"
    >
  >;

interface BuildingDef extends Omit<
  Building,
  | "action"
  | "updateEffects"
  | "calculateEffects"
  | "basicProductionCalculation"
  | "steelProductionCalculation"
  | "canSell"
  | "getMaxPhantoms"
  | "getPhantomMagnetos"
> {
  action?(self: BuildingState, game: GamePage): void;
  updateEffects?(self: BuildingState, game: GamePage): void;
  calculateEffects?(self: BuildingState, game: GamePage): void;
  basicProductionCalculation?(self: BuildingState, game: GamePage): void;
  steelProductionCalculation?(
    self: BuildingState,
    game: GamePage,
    calledByAction?: boolean,
  ): number;
  canSell?(self: BuildingState, game: GamePage): boolean;
  getMaxPhantoms?(self: BuildingState, game: GamePage): number;
  getPhantomMagnetos?(self: BuildingState, game: GamePage): number;
}

class BuildingData {
  static getLabel(name: BuildingName, stage?: number): string | undefined {
    return currentText(name, stage)?.label;
  }

  static getDescription(
    name: BuildingName,
    stage: number | undefined,
    game: GamePage,
  ): string | undefined {
    return resolveText(currentText(name, stage)?.description, game);
  }

  static getFlavor(
    name: BuildingName,
    stage: number | undefined,
    game: GamePage,
  ): string | undefined {
    return resolveText(currentText(name, stage)?.flavor, game);
  }

  static getGroups(game: GamePage): BuildingGroup[] {
    return buildingGroups.map((group) => ({
      name: group.name,
      title: groupTitles[group.name],
      buildings:
        typeof group.buildings === "function"
          ? group.buildings(game)
          : group.buildings,
    }));
  }

  static buildingsOrder = buildingsOrder;

  static getFilterTitle(name: BuildingFilterName): string {
    return filterTitles[name];
  }

  static createBuildings(): BuildingDef[] {
    return [
      //----------------------------------- Food production ----------------------------------------
      {
        name: "field",
        unlockRatio: 0.3,
        defaultUnlockable: true,
        prices: [{ name: "catnip", val: 10 }],
        priceRatio: 1.12,
        effects: {
          catnipPerTickBase: 0.125,
        },
        unlockScheme: {
          name: "catnip",
          threshold: 56 /* need one barn */,
        },
      },
      {
        name: "pasture",
        unlockRatio: 0.3,
        stages: [
          {
            prices: [
              { name: "catnip", val: 100 },
              { name: "wood", val: 10 },
            ],
            priceRatio: 1.15,
            effects: {
              catnipDemandRatio: -0.005,
            },
            stageUnlocked: true,
          },
          {
            prices: [{ name: "titanium", val: 250 }],
            priceRatio: 1.15,
            calculateEffects: function (self, game) {
              self.effects = {
                energyProduction: (
                  self.calculateEnergyProduction as BuildingState["calculateEnergyProduction"]
                )(game, game.calendar.season),
              };
            },
            calculateEnergyProduction: function (game, season) {
              if (game.challenges.isActive("winterIsComing")) {
                season = 3;
              }

              let energyProduction = 2 * (1 + game.getEffect("solarFarmRatio"));
              if (season == 3) {
                energyProduction *= 0.75;
              } else if (season == 1) {
                energyProduction /= 0.75;
                energyProduction *= 1 + game.getEffect("summerSolarFarmRatio"); //LDR specified in challenges.js
              }

              const seasonRatio = game.getEffect("solarFarmSeasonRatio");
              if (
                (season == 3 && seasonRatio == 1) ||
                (season != 1 && seasonRatio == 2)
              ) {
                energyProduction *= 1 + 0.15 * seasonRatio;
              }

              return energyProduction;
            },
            stageUnlocked: false,
          },
        ],
        effects: {},
        calculateEffects: function (self, game) {
          const stageMeta = self.stages[self.stage];
          if (stageMeta.calculateEffects) {
            stageMeta.calculateEffects(stageMeta, game);
          }
        },
      },
      {
        name: "aqueduct",
        unlockRatio: 0.3,
        stages: [
          {
            prices: [{ name: "minerals", val: 75 }],
            priceRatio: 1.12,
            effects: {
              catnipRatio: 0.03,
            },
            stageUnlocked: true,
          },
          {
            prices: [
              { name: "titanium", val: 2500 },
              { name: "concrate", val: 100 },
              { name: "gear", val: 5 },
            ],
            priceRatio: 1.15,
            effects: {
              energyProduction: 5,
            },
            stageUnlocked: false,
          },
        ],
        effects: {
          catnipRatio: 0,
          energyProduction: 0,
        },
        calculateEffects: function (self, game) {
          const stageMeta = self.stages[self.stage];
          if (self.stage == 0) {
            //do nothing
          } else if (self.stage == 1) {
            const effects = {
              energyProduction: 5,
            };
            effects["energyProduction"] *=
              1 + game.getEffect("hydroPlantRatio");
            stageMeta.effects = effects;
          }
        },
      },
      //----------------------------------- Population ----------------------------------------
      {
        name: "hut",
        unlockRatio: 0.3,
        prices: [{ name: "wood", val: 5 }],
        priceRatio: 2.5,
        defaultUnlockable: true,
        unlocks: {
          //unlock village tab
          tabs: ["village"],
        },
        effects: {
          manpowerMax: 75,
          maxKittens: 2,
        },
        breakIronWill: true, //har har har
      },
      {
        name: "logHouse",
        unlockRatio: 0.3,
        prices: [
          { name: "wood", val: 200 },
          { name: "minerals", val: 250 },
        ],
        priceRatio: 1.15,
        effects: {
          manpowerMax: 50,
          maxKittens: 1,
        },
        unlocks: {
          tabs: ["village"],
        },
        breakIronWill: true,
      },
      {
        name: "mansion",
        prices: [
          { name: "titanium", val: 25 },
          { name: "slab", val: 185 },
          { name: "steel", val: 75 },
        ],
        priceRatio: 1.15,
        effects: {
          manpowerMax: 50,
          maxKittens: 1,
        },
        unlocks: {
          tabs: ["village"],
        },
        breakIronWill: true,
      },
      //----------------------------------- Science ----------------------------------------
      {
        name: "library",
        stages: [
          {
            unlockRatio: 0.3,
            prices: [{ name: "wood", val: 25 }],
            effects: {
              scienceRatio: 0,
              scienceMax: 0,
              cultureMax: 0,
            },
            stageUnlocked: true,
          },
          {
            prices: [
              { name: "steel", val: 100 },
              { name: "concrate", val: 10 },
              { name: "microchip", val: 5 },
            ],
            //togglable: true,
            effects: {
              scienceMaxCompendia: 1000,
              cultureMax: 25,
              energyConsumption: 2,
              //"cathPollutionPerTickProd": 2, maybe in the future?
            },
            unlockScheme: {
              name: "computer",
              threshold: 100,
            },
            stageUnlocked: false,
          },
        ],
        priceRatio: 1.15,
        defaultUnlockable: true,
        unlocks: {
          tabs: ["science"],
          jobs: ["scholar"],
        },
        calculateEffects: function (self, game) {
          const stageMeta = self.stages[self.stage];
          const effects: Record<string, number> = {
            scienceRatio: 0.1,
            scienceMax: 250,
            cultureMax: 10,
          };

          const libraryRatio = game.getEffect("libraryRatio");
          effects["scienceMax"] *=
            1 + (game.bld.get("observatory").on as number) * libraryRatio;

          if (self.stage == 1) {
            effects["scienceMaxCompendia"] = 1000;
            effects["scienceMax"] *= 3; //250->750 base science boos for data centers
            effects["cultureMax"] = 250;

            const biolabBonus =
              (game.bld.get("biolab").val as number) *
              game.getEffect("uplinkDCRatio");
            if (game.workshop.get("uplink").researched) {
              effects["scienceMaxCompendia"] *= 1 + biolabBonus;
              effects["scienceMax"] *= 1 + biolabBonus;
              effects["cultureMax"] *= 1 + biolabBonus;
            }

            effects["energyConsumption"] = 2;
            if (game.workshop.get("cryocomputing").researched) {
              effects["energyConsumption"] = 1;
            }
            //effects["cathPollutionPerTickProd"] = effects["energyConsumption"];

            if (game.workshop.get("machineLearning").researched) {
              let dataCenterAIRatio = game.getEffect("dataCenterAIRatio");
              dataCenterAIRatio *=
                1 + game.getEffect("aiCoreUpgradeBonus") || 0;
              effects["scienceMaxCompendia"] *=
                1 + (game.bld.get("aiCore").on as number) * dataCenterAIRatio;
              effects["scienceMax"] *=
                1 + (game.bld.get("aiCore").on as number) * dataCenterAIRatio;
              effects["cultureMax"] *=
                1 + (game.bld.get("aiCore").on as number) * dataCenterAIRatio;
            }
          }

          stageMeta.effects = effects;
          if (self.val) {
            game.time.queue.unlockQueueSource("tech");
            game.time.queue.unlockQueueSource("policies");
          }
        },
      },
      {
        name: "academy",
        unlockRatio: 0.3,
        prices: [
          { name: "wood", val: 50 },
          { name: "minerals", val: 70 },
          { name: "science", val: 100 },
        ],
        priceRatio: 1.15,
        effects: {
          scienceRatio: 0.2,
          skillXP: 0.0005,
          scienceMax: 500,
          cultureMax: 25,
          academyMeteorBonus: 0,
        },
        calculateEffects: function (self, game) {
          if (
            game.workshop.getZebraUpgrade("minerologyDepartment").researched
          ) {
            self.effects["academyMeteorBonus"] = 0.01;
          } else {
            self.effects["academyMeteorBonus"] = 0;
          }
          if (game.challenges.isActive("anarchy")) {
            //Kittens can't learn skills in Anarchy anyways; might as well set skillXP to 0 so it's hidden from the tooltip.
            self.effects["skillXP"] = 0;
          } else {
            self.effects["skillXP"] = 0.0005;
          }
        },
        unlockScheme: {
          name: "school",
          threshold: 68,
        },
      },
      {
        name: "observatory",
        prices: [
          { name: "iron", val: 750 },
          { name: "science", val: 1000 },
          { name: "slab", val: 35 },
          { name: "scaffold", val: 50 },
        ],
        priceRatio: 1.1,
        effects: {
          starEventChance: 0.002,
          starAutoSuccessChance: 0.01,
        },
        calculateEffects: function (self, game) {
          const ratio = 1 + game.getEffect("observatoryRatio");
          self.effects["scienceRatio"] = ratio * 0.25;
          self.effects["scienceMax"] =
            ratio * (game.workshop.get("astrolabe").researched ? 1500 : 1000);
        },
      },
      {
        name: "biolab",
        prices: [
          { name: "science", val: 1500 },
          { name: "slab", val: 100 },
          { name: "plastic", val: 15 },
          { name: "alloy", val: 25 },
        ],
        priceRatio: 1.1,
        effects: {
          scienceRatio: 0.35,
          refineRatio: 0.1,
          scienceMax: 0,
          catnipPerTickCon: 0,
          oilPerTickProd: 0,
          energyConsumption: 0,
          compediumCraftRatio: 0,
          compediumGlobalCraftRatio: 0,
        },
        effectsCalculated: {},
        calculateEffects: function (self, game) {
          if (game.workshop.get("biofuel").researched) {
            self.togglable = true;
            self.effects["catnipPerTickCon"] = -1;
            self.effects["oilPerTickProd"] =
              0.02 * (1 + game.getEffect("biofuelRatio"));
            self.effects["energyConsumption"] =
              1 * (1 + game.getEffect("biolabEnergyRatio"));
          } else {
            self.togglable = false;
            self.effects["catnipPerTickCon"] = 0;
            self.effects["oilPerTickProd"] = 0;
            self.effects["energyConsumption"] = 0;
          }

          if (game.workshop.get("petri").researched) {
            self.effects["compediumCraftRatio"] = 0.01;
            self.effects["compediumGlobalCraftRatio"] = 0.001;
          }

          self.effects["scienceMax"] = 1500;
          if (
            game.workshop.get("uplink").researched &&
            game.bld.get("library").stage == 1
          ) {
            const datacenterBonus =
              (game.bld.get("library").val as number) *
              game.getEffect("uplinkLabRatio");
            self.effects["scienceMax"] *= 1 + datacenterBonus;
          }

          for (const i in self.effects) {
            self.effectsCalculated[i] = self.effects[i];
          }
          if (game.workshop.get("biofuel").researched) {
            self.effects["scienceMax"] *=
              1 + game.getEffect("biolabBiofuelScienceMaxRatio") * self.on;
          }
        },
        lackResConvert: false,
        action: function (self, game) {
          if (game.workshop.get("biofuel").researched) {
            const amt = game.resPool.getAmtDependsOnStock(
              [
                {
                  res: "catnip",
                  amt: -self.effectsCalculated["catnipPerTickCon"],
                },
              ],
              self.on,
            );
            for (const i in self.effects) {
              if (i == "catnipPerTickCon" || i == "oilPerTickProd") {
                self.effects[i] = self.effectsCalculated[i] * amt;
              }
            }

            if (self.val) {
              self.effects["scienceRatio"] = 0.35 * (1 + self.on / self.val);
              self.effects["scienceMax"] =
                self.effectsCalculated["scienceMax"] *
                (1 + game.getEffect("biolabBiofuelScienceMaxRatio") * self.on);
            }

            return amt;
          }
        },
      },
      //----------------------------------- Resource storage -------------------------------------------
      {
        name: "barn",
        unlockRatio: 0.3,
        prices: [{ name: "wood", val: 50 }],
        priceRatio: 1.75,
        effects: {
          catnipMax: 0,
          woodMax: 0,
          mineralsMax: 0,
          coalMax: 0,
          ironMax: 0,
          titaniumMax: 0,
          goldMax: 0,
        },
        calculateEffects: function (self, game) {
          const effects = {
            catnipMax: 5000,
            woodMax: 200,
            mineralsMax: 250,
            coalMax: 60,
            ironMax: 50,
            titaniumMax: 2,
            goldMax: 10,
          };

          self.effects = game.resPool.addBarnWarehouseRatio(effects);
        },
      },
      {
        name: "warehouse",
        isAutomationEnabled: null,
        stages: [
          {
            prices: [
              { name: "beam", val: 1.5 },
              { name: "slab", val: 2 },
            ],
            priceRatio: 1.15,
            effects: {
              catnipMax: 0,
              woodMax: 0,
              mineralsMax: 0,
              coalMax: 0,
              ironMax: 0,
              titaniumMax: 0,
              goldMax: 0,
            },
            stageUnlocked: true,
            togglable: false,
          },
          {
            prices: [
              { name: "titanium", val: 10000 },
              { name: "eludium", val: 500 },
              { name: "kerosene", val: 1000 },
              { name: "blueprint", val: 500 },
              /**
               * Spaceport uses  a much steper price ratio for starcharts to be a dedicated starchart sinker
               */
              { name: "starchart", val: 100000, multPriceRatio: 1.35 },
            ],
            priceRatio: 1.15,
            effects: {
              moonBaseStorageBonus: 0,
              planetCrackerStorageBonus: 0,
              cryostationStorageBonus: 0,
              energyConsumption: 0,
              tradeVolume: 0,
            },
            stageUnlocked: true,
            togglable: true,
            // isAutomationEnabled: null
          },
        ],
        calculateEffects: function (self, game) {
          const stageMeta = self.stages[self.stage];
          /** @type {Record<string, number>} */
          let effects;
          if (self.stage == 0) {
            effects = {
              catnipMax: 0,
              woodMax: 150,
              mineralsMax: 200,
              coalMax: 30,
              ironMax: 25,
              titaniumMax: 10,
              goldMax: 5,
            };

            if (game.workshop.get("silos").researched) {
              effects["catnipMax"] = 750;
            }

            stageMeta.effects = game.resPool.addBarnWarehouseRatio(effects);
          } else if (self.stage == 1) {
            stageMeta.priceRules = true;
            effects = {
              moonBaseStorageBonus: 0.0085,
              planetCrackerStorageBonus: 0.0085,
              cryostationStorageBonus: 0.0085,
              energyConsumption: 5,
              tradeVolume: 0,
            };
            if (self.on >= 10) {
              //The first 10 Spaceports each cost 5Wt to run.
              //The 11th Spaceport costs 6Wt to run.
              //The 12th Spaceport costs 7Wt to run.
              //etc.
              effects["energyConsumption"] = 0.5 * (self.on - 9) + 45 / self.on;
            }
            if (
              game.workshop.get("freightfulExchange").researched &&
              self.isAutomationEnabled === null
            ) {
              self.isAutomationEnabled = true;
              stageMeta.isAutomationEnabled = true;
            } else if (
              !game.workshop.get("freightfulExchange").researched &&
              self.isAutomationEnabled !== null
            ) {
              self.isAutomationEnabled = null;
              stageMeta.isAutomationEnabled = null;
            }
            if (self.isAutomationEnabled) {
              effects["tradeVolume"] =
                0.5 +
                (game.workshop.get("transportSuperposition").researched
                  ? 0.5
                  : 0);
            } else {
              effects["tradeVolume"] = 0;
            }
            stageMeta.effects = effects;
          }
        },
        unlocks: {
          upgrades: ["transportSuperposition"],
        },
        unlockScheme: {
          name: "minimalist",
          threshold: 10,
        },
      },
      {
        name: "harbor",
        prices: [
          { name: "slab", val: 50 },
          { name: "plate", val: 75 },
          { name: "scaffold", val: 5 },
        ],
        priceRatio: 1.15,
        effects: {
          catnipMax: 0,
          woodMax: 0,
          mineralsMax: 0,
          coalMax: 0,
          ironMax: 0,
          titaniumMax: 0,
          goldMax: 0,
        },
        calculateEffects: function (self, game) {
          const effects = {
            catnipMax: 2500,
            woodMax: 700,
            mineralsMax: 950,
            coalMax: 100,
            ironMax: 150,
            titaniumMax: 50,
            goldMax: 25,
          };

          effects["coalMax"] *= 1 + game.getEffect("harborCoalRatio");

          const cargoShips = game.workshop.get("cargoShips");
          if (cargoShips.researched) {
            const shipVal = game.resPool.get("ship").value;

            //100% to 225% with slow falldown on the 75%
            const limit =
              2.25 +
              game.getEffect("shipLimit") *
                (game.bld.get("reactor").on as number) *
                (1 + game.getEffect("harborLimitRatioPolicy"));
            const ratio =
              1 +
              game.getLimitedDR(
                (cargoShips.effects as Record<string, number>)["harborRatio"] *
                  shipVal,
                limit,
              );

            effects["catnipMax"] *= ratio;
            effects["woodMax"] *= ratio;
            effects["mineralsMax"] *= ratio;
            effects["coalMax"] *= ratio;
            effects["ironMax"] *= ratio;
            effects["titaniumMax"] *= ratio;
            effects["goldMax"] *= ratio;
          }

          self.effects = game.resPool.addBarnWarehouseRatio(effects);
        },
      },
      //----------------------------------- Resource production ----------------------------------------
      {
        name: "mine",
        unlockRatio: 0.15,
        prices: [{ name: "wood", val: 100 }],
        priceRatio: 1.15,
        unlocks: {
          jobs: ["miner"],
        },
        effects: {
          mineralsRatio: 0,
          coalPerTickBase: 0,
          cathPollutionPerTickProd: 0,
        },
        calculateEffects: function (self, game) {
          const effects = {
            mineralsRatio: 0.2,
            coalPerTickBase: 0,
            cathPollutionPerTickProd: 0.08,
          };

          if (game.workshop.get("deepMining").researched) {
            //fun but ugly hack
            effects["coalPerTickBase"] = 0.003;
          }

          self.effects = effects;
          self.togglable = game.science.get("ecology").researched;
        },
        unlockScheme: {
          name: "anthracite",
          threshold: 92, // 92% carbon content in coal to have anthracite
        },
      },
      {
        name: "quarry",
        unlockRatio: 0.3,
        prices: [
          { name: "slab", val: 1000 },
          { name: "steel", val: 125 },
          { name: "scaffold", val: 50 },
        ],
        priceRatio: 1.15,
        effects: {
          mineralsRatio: 0.35,
          coalPerTickBase: 0.015,
          uraniumPerTickBase: 0,
          cathPollutionPerTickProd: 0.25,
          slabCraftRatio: 0,
        },
        calculateEffects: function (self, game) {
          const effects = {
            mineralsRatio: 0.35,
            coalPerTickBase: 0.015,
            uraniumPerTickBase: 0,
            cathPollutionPerTickProd: 0.25,
            slabCraftRatio: 0,
          };
          if (game.workshop.get("orbitalGeodesy").researched) {
            effects["uraniumPerTickBase"] = 0.0005; //4% of accelerator output
          }
          if (game.science.getPolicy("nagaRelationsMasons").researched) {
            effects["slabCraftRatio"] = game.getEffect("quarrySlabCraftBonus");
          }
          self.effects = effects;
          self.togglable = game.science.get("ecology").researched;
        },
      },
      {
        name: "smelter",
        unlockRatio: 0.15,
        prices: [{ name: "minerals", val: 200 }],
        priceRatio: 1.15,
        effects: {
          woodPerTickCon: 0,
          mineralsPerTickCon: 0,
          coalPerTickAutoprod: 0,
          ironPerTickAutoprod: 0,
          titaniumPerTickAutoprod: 0,
          goldPerTickAutoprod: 0,
          cathPollutionPerTickProd: 0.15,
        },
        effectsCalculated: {},
        lackResConvert: false,
        calculateEffects: function (self, game) {
          const smelterRatio = 1 + game.getEffect("smelterRatio");
          self.effects["ironPerTickAutoprod"] = 0.02 * smelterRatio;

          if (game.workshop.get("goldOre").researched) {
            self.effects["goldPerTickAutoprod"] = 0.001;
          } else {
            self.effects["goldPerTickAutoprod"] = 0;
          }

          if (game.workshop.get("coalFurnace").researched) {
            self.effects["coalPerTickAutoprod"] = 0.005 * smelterRatio;
          } else {
            self.effects["coalPerTickAutoprod"] = 0;
          }

          if (game.workshop.get("nuclearSmelters").researched) {
            self.effects["titaniumPerTickAutoprod"] = 0.0015;
          } else {
            self.effects["titaniumPerTickAutoprod"] = 0;
          }

          self.effects["woodPerTickCon"] = -0.05;
          self.effects["mineralsPerTickCon"] = -0.1;

          for (const i in self.effects) {
            self.effectsCalculated[i] = self.effects[i];
          }
        },
        action: function (self, game) {
          // TODO: How to integrate autoProdRatio with calculateEffects?

          if (self.on < 1) {
            return;
          }

          //safe switch for IW to save precious resources, as per players request
          //only if option is enabled, because Chris says so
          const iron = game.resPool.get("iron");
          if (
            game.ironWill &&
            game.opts.IWSmelter &&
            iron.value > iron.maxValue * 0.95
          ) {
            self.on = 0;
            return;
          }

          const amt = game.resPool.getAmtDependsOnStock(
            [
              { res: "wood", amt: -self.effectsCalculated["woodPerTickCon"] },
              {
                res: "minerals",
                amt: -self.effectsCalculated["mineralsPerTickCon"],
              },
            ],
            self.on,
          );
          for (const i in self.effects) {
            if (
              i == "woodPerTickCon" ||
              i == "mineralsPerTickCon" ||
              i == "coalPerTickAutoprod" ||
              i == "ironPerTickAutoprod" ||
              i == "titaniumPerTickAutoprod" ||
              i == "goldPerTickAutoprod"
            ) {
              self.effects[i] = self.effectsCalculated[i] * amt;
            }
          }

          return amt;
        },
      },
      {
        name: "calciner",
        prices: [
          { name: "titanium", val: 15 },
          { name: "oil", val: 500 },
          { name: "steel", val: 100 },
          { name: "blueprint", val: 1 },
        ],
        priceRatio: 1.15,
        effects: {
          mineralsPerTickCon: -1.5,
          coalPerTickCon: 0,
          ironPerTickCon: 0,
          ironPerTickAutoprod: 0.15,
          titaniumPerTickAutoprod: 0.0005,
          oilPerTickCon: -0.024,
          steelPerTickProd: 0,
          energyConsumption: 1,
          cathPollutionPerTickProd: 1,
        },
        calculateEffects: function (self, game) {
          self.basicProductionCalculation(self, game);
          self.steelProductionCalculation(self, game);
        },
        effectsCalculated: {},
        basicProductionCalculation: function (self, game) {
          self.effects["mineralsPerTickCon"] = -1.5;
          self.effects["oilPerTickCon"] = -0.024; //base + 0.01
          const calcinerRatio = game.getEffect("calcinerRatio");
          self.effects["ironPerTickAutoprod"] = 0.15 * (1 + calcinerRatio);
          self.effects["titaniumPerTickAutoprod"] =
            0.0005 * (1 + calcinerRatio * 3);

          self.effectsCalculated["mineralsPerTickCon"] =
            self.effects["mineralsPerTickCon"];
          self.effectsCalculated["oilPerTickCon"] =
            self.effects["oilPerTickCon"];
          self.effectsCalculated["ironPerTickAutoprod"] =
            self.effects["ironPerTickAutoprod"];
          self.effectsCalculated["titaniumPerTickAutoprod"] =
            self.effects["titaniumPerTickAutoprod"];
        },
        isAutomationEnabled: null,
        steelProductionCalculation: function (self, game, calledByAction) {
          self.effects["coalPerTickCon"] = 0;
          self.effects["ironPerTickCon"] = 0;
          self.effects["steelPerTickProd"] = 0;

          const steelRatio = game.getEffect("calcinerSteelRatio");
          if (steelRatio == 0) {
            self.isAutomationEnabled = null;
          } else {
            if (self.isAutomationEnabled == null) {
              self.isAutomationEnabled = true;
            }

            if (self.isAutomationEnabled) {
              // Second conversion of some of the iron that was just created, to steel
              let difference =
                self.effects["ironPerTickAutoprod"] *
                steelRatio *
                game.bld.getAutoProductionRatio(); //HACK
              // Cycle Effect
              const effectsTemp: Record<string, number> = {};
              effectsTemp["iron"] = difference;
              game.calendar.cycleEffectsFestival(effectsTemp);
              difference = effectsTemp["iron"];

              //necrocracy global effect
              difference *=
                1 +
                game.resPool.get("sorrow").value *
                  game.getEffect("blsProductionBonus");
              //policy ratio effects
              difference *= 1 + game.getEffect("ironPolicyRatio");

              self.effects["coalPerTickCon"] = -difference;
              self.effects["ironPerTickCon"] = -difference;
              self.effects["steelPerTickProd"] = difference / 100;

              if (calledByAction) {
                const amt = game.resPool.getAmtDependsOnStock(
                  [
                    { res: "coal", amt: -self.effects["coalPerTickCon"] },
                    { res: "iron", amt: -self.effects["ironPerTickCon"] },
                  ],
                  self.on,
                );

                self.effects["coalPerTickCon"] *= amt;
                self.effects["ironPerTickCon"] *= amt;

                // Automated production, metallurgist leader won't help here
                self.effects["steelPerTickProd"] *=
                  amt *
                  (1 +
                    game.getCraftRatio() *
                      game.getEffect("calcinerSteelCraftRatio") +
                    (game.bld.get("reactor").on as number) *
                      game.getEffect("calcinerSteelReactorBonus")) *
                  (1 + game.getEffect("calcinerSteelRatioBonus"));

                return amt;
              } else {
                self.effects["steelPerTickProd"] *=
                  1 +
                  game.getCraftRatio() *
                    game.getEffect("calcinerSteelCraftRatio") +
                  (game.bld.get("reactor").on as number) *
                    game.getEffect("calcinerSteelReactorBonus");
              }
            }
          }
          return -1;
        },
        lackResConvert: false,
        action: function (self, game) {
          // TODO: How to integrate autoProdRatio with calculateEffects?

          if (self.on < 1) {
            return;
          }

          let amt = game.resPool.getAmtDependsOnStock(
            [
              {
                res: "minerals",
                amt: -self.effectsCalculated["mineralsPerTickCon"],
              },
              { res: "oil", amt: -self.effectsCalculated["oilPerTickCon"] },
            ],
            self.on,
          );
          self.effects["mineralsPerTickCon"] =
            self.effectsCalculated["mineralsPerTickCon"] * amt;
          self.effects["oilPerTickCon"] =
            self.effectsCalculated["oilPerTickCon"] * amt;
          self.effects["ironPerTickAutoprod"] =
            self.effectsCalculated["ironPerTickAutoprod"] * amt;
          self.effects["titaniumPerTickAutoprod"] =
            self.effectsCalculated["titaniumPerTickAutoprod"] * amt;

          let amtFinal = amt;

          //self.effects["coalPerTickAutoprod"] = self.effects["ironPerTickAutoprod"] * game.getEffect("calcinerCoalRatio");

          amt = self.steelProductionCalculation(self, game, true);
          if (amt > -1) {
            amtFinal = (amt + amtFinal) / 2;
          }
          return amtFinal;
        },
      },
      {
        name: "steamworks",
        prices: [
          { name: "steel", val: 65 },
          { name: "gear", val: 20 },
          { name: "blueprint", val: 1 },
        ],
        priceRatio: 1.25,
        effects: {
          coalRatioGlobal: 0,
          manuscriptPerTickProd: 0,
          energyProduction: 1,
          magnetoBoostRatio: 0.15,
          cathPollutionPerTickProd: 1,
        },
        calculateEffects: function (self, game) {
          self.effects["coalRatioGlobal"] =
            -0.8 + game.getEffect("coalRatioGlobalReduction");

          let amt = 0;
          if (game.workshop.get("printingPress").researched) {
            amt = 0.0005; // 2 per year per SW

            if (game.workshop.get("offsetPress").researched) {
              amt *= 4;
            }
            if (game.workshop.get("photolithography").researched) {
              amt *= 4;
            }
          }
          self.effects["manuscriptPerTickProd"] = amt;
          self.effects["magnetoBoostRatio"] =
            0.15 + game.getEffect("magnetoBoostBonusPolicy");
        },
        jammed: false,
        togglableOnOff: true,
        isAutomationEnabled: null,
        action: function (self, game) {
          if (game.workshop.get("factoryAutomation").researched) {
            if (self.isAutomationEnabled == null) {
              //force non-null value
              self.isAutomationEnabled = true;
            }
          } else {
            self.isAutomationEnabled = null;
            return;
          }
          if (self.on < 1 || self.jammed) {
            return;
          }

          const wood = game.resPool.get("wood");
          const minerals = game.resPool.get("minerals");
          const iron = game.resPool.get("iron");

          if (wood.maxValue == 0 || minerals.maxValue == 0) {
            // Hack to prevent factory automation from starting
            // when the page is first loaded, before caps are
            return;
          }

          const baseAutomationRate = 0.02;
          // Cap automation at 90% of resource cap to prevent trying to craft more than you have
          const automationRate = Math.min(
            baseAutomationRate * (self.on + 1),
            0.9,
          );

          const newCrafter = function (
            consumedResource: GameResource,
            craftedResourceName: CraftName,
            isAllowed: boolean | undefined,
          ) {
            const consumedQuantity = consumedResource.value * automationRate;
            return {
              numberOfCrafts:
                isAllowed &&
                consumedResource.value >=
                  consumedResource.maxValue * (1 - baseAutomationRate)
                  ? Math.max(
                      0,
                      Math.floor(
                        consumedQuantity /
                          (
                            game.workshop.getCraft(craftedResourceName)
                              .prices as ResourcePrice[]
                          )[0].val,
                      ),
                    )
                  : 0,
              craft: function () {
                if (this.numberOfCrafts > 0) {
                  game.workshop.craft(
                    craftedResourceName,
                    this.numberOfCrafts,
                    true /*suppressUndo*/,
                  );
                  // Automated production, metallurgist leader won't help here
                  game.msg(
                    $I("bld.msg.automation." + craftedResourceName + "s", [
                      game.getDisplayValueExt(consumedQuantity),
                      game.getDisplayValueExt(
                        this.numberOfCrafts * (1 + game.getCraftRatio()),
                      ),
                    ]),
                    null,
                    "workshopAutomation",
                    true,
                  );
                }
              },
            };
          };

          const beamCrafter = newCrafter(wood, "beam", true);
          const slabCrafter = newCrafter(minerals, "slab", true);
          const plateCrafter = newCrafter(
            iron,
            "plate",
            game.workshop.get("pneumaticPress").researched,
          );

          if (
            beamCrafter.numberOfCrafts == 0 &&
            slabCrafter.numberOfCrafts == 0 &&
            plateCrafter.numberOfCrafts == 0
          ) {
            return;
          }

          //Jam until next year
          self.jammed = true;

          if (!self.isAutomationEnabled) {
            game.msg($I("bld.msg.automation.skip"), null, "workshopAutomation");
            return;
          }

          beamCrafter.craft();
          slabCrafter.craft();
          plateCrafter.craft();
          game.msg($I("bld.msg.automation"), null, "workshopAutomation");
        },
      },
      {
        name: "magneto",
        prices: [
          { name: "gear", val: 5 },
          { name: "alloy", val: 10 },
          { name: "blueprint", val: 1 },
        ],
        priceRatio: 1.25,
        effects: {
          oilPerTick: -0.05,
          energyProduction: 5,
          magnetoRatio: 0.02,
          cathPollutionPerTickProd: 5,
        },
        action: function (self, game) {
          const oil = game.resPool.get("oil");
          if (oil.value + self.effects["oilPerTick"] <= 0) {
            self.on--; //Turn off one per tick until oil flow is sufficient
          }
        },
        getMaxPhantoms: function (self, game) {
          const hydroPlant = game.bld.getBuildingExt("aqueduct").meta;
          if (
            hydroPlant.stage == 1 &&
            game.science.getPolicy("lizardRelationsEcologists").researched
          ) {
            return Math.floor(
              Math.min((hydroPlant.on as number) / 3, self.val * 0.8),
            );
          }
          //Else, policy isn't active
          return 0;
        },
        //Phantom Magnetos contribute to production bonus without consuming resources or producing pollution.
        //Maybe this was a bad name.  They're not like phantom Tradeposts.
        //These ones have to be built & turned off.
        getPhantomMagnetos: function (self, game) {
          if (self.on == 0) {
            //At least 1 real Magneto must be on to benefit from phantoms.
            return 0;
          }
          //Can't benefit from more phantoms than there are inactive Magnetos
          return Math.min(self.getMaxPhantoms(self, game), self.val - self.on);
        },
      },
      {
        name: "lumberMill",
        unlockRatio: 0.3,
        prices: [
          { name: "wood", val: 100 },
          { name: "minerals", val: 250 },
          { name: "iron", val: 50 },
        ],
        priceRatio: 1.15,
        effects: {
          woodRatio: 0,
        },
        calculateEffects: function (self, game) {
          self.effects["woodRatio"] =
            0.1 + game.getEffect("lumberMillRatio") * 0.1;
        },
      },
      {
        name: "oilWell",
        prices: [
          { name: "steel", val: 50 },
          { name: "gear", val: 25 },
          { name: "scaffold", val: 25 },
        ],
        priceRatio: 1.15,
        effects: {
          oilPerTickBase: 0.02,
          oilMax: 1500,
          energyConsumption: 0,
          cathPollutionPerTickProd: 0,
        },
        isAutomationEnabled: null,
        calculateEffects: function (self, game) {
          //The upgrade that optionally increases oil prod at the cost of energy:
          const hasPumpjack = game.workshop.get("pumpjack").researched;
          self.togglable = hasPumpjack;

          if (hasPumpjack) {
            if (self.isAutomationEnabled == null) {
              //force non-null value
              self.isAutomationEnabled = true;
            }
          } else {
            self.isAutomationEnabled = null;
          }

          let oilRatio = 1 + game.getEffect("oilWellRatio");
          if (self.isAutomationEnabled == false) {
            oilRatio -= (
              game.workshop.get("pumpjack").effects as Record<string, number>
            )["oilWellRatio"];
          }
          self.effects["oilPerTickBase"] = 0.02 * oilRatio;

          self.effects["energyConsumption"] = self.isAutomationEnabled ? 1 : 0;
          self.effects["cathPollutionPerTickProd"] = self.isAutomationEnabled
            ? 1
            : 0;
        },
        unlockScheme: {
          name: "oil",
          threshold: 73,
        },
      },
      //----------------------------------- Other ----------------------------------------
      {
        name: "workshop",
        defaultUnlockable: true,
        unlockRatio: 0.0025,
        prices: [
          { name: "wood", val: 100 },
          { name: "minerals", val: 400 },
        ],
        priceRatio: 1.15,
        unlocks: {
          tabs: ["workshop"],
        },
        effects: {
          craftRatio: 0.06, //6% for craft output
        },
        calculateEffects: function (self, game) {
          if (self.val) {
            game.time.queue.unlockQueueSource("upgrades");
            if (self.val > 1) {
              const thePolicy = game.science.getPolicy("scientificCommunism");
              if (!thePolicy.researched) {
                thePolicy.blocked = true;
              }
            }
          }
        },
      },
      {
        name: "factory",
        prices: [
          { name: "titanium", val: 2000 },
          { name: "plate", val: 2500 },
          { name: "concrate", val: 15 },
        ],
        isAutomationEnabled: null,
        priceRatio: 1.15,
        effects: {
          craftRatio: 0,
          energyConsumption: 0,
          cathPollutionPerTickProd: 0,
          cathPollutionPerTickCon: 0,
        },
        unlocks: {
          policies: ["liberalism", "communism", "fascism"],
        },
        unlockScheme: {
          name: "factory",
          threshold: 20,
        },
        calculateEffects: function (self, game) {
          if (self.val > 0) {
            const thePolicy = game.science.getPolicy("scientificCommunism");
            if (!thePolicy.researched) {
              thePolicy.blocked = true;
            }
          }
          const effects: Record<string, number> = {
            craftRatio:
              0.05 * (1 + game.getEffect("environmentFactoryCraftBonus")),
          };

          if (game.workshop.get("factoryLogistics").researched) {
            effects["craftRatio"] =
              0.06 * (1 + game.getEffect("environmentFactoryCraftBonus"));
          }

          effects["energyConsumption"] = 2;
          if (game.workshop.get("carbonSequestration").researched) {
            self.isAutomationEnabled =
              self.isAutomationEnabled === null
                ? true
                : self.isAutomationEnabled;
          } else {
            self.isAutomationEnabled = null;
          }
          effects["energyConsumption"] *= self.isAutomationEnabled ? 2 : 1;
          effects["cathPollutionPerTickProd"] = self.isAutomationEnabled
            ? 0
            : game.workshop.get("carbonSequestration").researched
              ? 1
              : 2;
          effects["cathPollutionPerTickCon"] = self.isAutomationEnabled
            ? -2
            : 0;
          self.effects = effects;
        },
      },
      {
        name: "reactor",
        prices: [
          { name: "titanium", val: 3500 },
          { name: "plate", val: 5000 },
          { name: "concrate", val: 50 },
          { name: "blueprint", val: 25 },
        ],
        priceRatio: 1.15,
        effects: {
          uraniumPerTick: -0.001,
          thoriumPerTick: 0,
          productionRatio: 0.05,
          uraniumMax: 250,
          energyProduction: 10,
        },
        isAutomationEnabled: null,
        calculateEffects: function (self, game) {
          self.effects["uraniumPerTick"] =
            -0.001 * (1 - game.getEffect("uraniumRatio"));
          if (game.workshop.get("thoriumReactors").researched) {
            if (self.isAutomationEnabled == null) {
              self.isAutomationEnabled = true; //force non-null value
            }
          } else {
            self.isAutomationEnabled = null;
          }
        },
        action: function (self, game) {
          if (
            game.resPool.get("uranium").value +
              self.effects["uraniumPerTick"] <=
            0
          ) {
            self.on = 0;
          }

          const stopAutomation =
            self.isAutomationEnabled == false ||
            (self.isAutomationEnabled &&
              game.resPool.get("thorium").value <= 0);
          self.effects["thoriumPerTick"] = stopAutomation
            ? 0
            : game.getEffect("reactorThoriumPerTick");

          let energyRatio = 1 + game.getEffect("reactorEnergyRatio");
          if (stopAutomation) {
            energyRatio -= (
              game.workshop.get("thoriumReactors").effects as Record<
                string,
                number
              >
            )["reactorEnergyRatio"];
            self.isAutomationEnabled = false;
          }
          self.effects["energyProduction"] = 10 * energyRatio;
        },
      },
      {
        name: "accelerator",
        prices: [
          { name: "titanium", val: 7500 },
          { name: "uranium", val: 25 },
          { name: "concrate", val: 125 },
        ],
        priceRatio: 1.15,
        effects: {
          titaniumPerTickCon: -0.015,
          uraniumPerTickAutoprod: 0.0025,
          catnipMax: 0,
          woodMax: 0,
          mineralsMax: 0,
          coalMax: 0,
          ironMax: 0,
          titaniumMax: 0,
          goldMax: 0,
          scienceMax: 0,
          energyConsumption: 0,
        },
        calculateEffects: function (self, game) {
          self.effects["energyConsumption"] = 2;

          self.effects["scienceMax"] = 0;
          if (game.workshop.get("lhc").researched) {
            self.effects["scienceMax"] = 2500;
          }

          //------------- limit upgrades ------------
          let capRatio = 0;
          if (game.workshop.get("energyRifts").researched) {
            capRatio = 1 + game.getEffect("acceleratorRatio");
          }

          self.effects["catnipMax"] = 30000 * capRatio;
          self.effects["woodMax"] = 20000 * capRatio;
          self.effects["mineralsMax"] = 25000 * capRatio;
          self.effects["coalMax"] = 2500 * capRatio;
          self.effects["ironMax"] = 7500 * capRatio;
          self.effects["titaniumMax"] = 750 * capRatio;
          self.effects["goldMax"] = 250 * capRatio;
        },
        lackResConvert: false,
        action: function (self, game) {
          // TODO: How to integrate autoProdRatio with calculateEffects?

          self.effects["titaniumPerTickCon"] = -0.015;
          self.effects["uraniumPerTickAutoprod"] = 0.0025;

          const amt = game.resPool.getAmtDependsOnStock(
            [{ res: "titanium", amt: -self.effects["titaniumPerTickCon"] }],
            self.on,
          );
          self.effects["titaniumPerTickCon"] *= amt;
          self.effects["uraniumPerTickAutoprod"] *= amt;

          return amt;
        },
      },
      {
        name: "tradepost",
        unlockRatio: 0.3,
        prices: [
          { name: "wood", val: 500 },
          { name: "minerals", val: 200 },
          { name: "gold", val: 10 },
        ],
        priceRatio: 1.15,
        effects: {
          fursDemandRatio: -0.04,
          ivoryDemandRatio: -0.04,
          spiceDemandRatio: -0.04,
          tradeRatio: 0.015,
          standingRatio: 0,
        },
        calculateEffects: function (self, game) {
          self.effects["standingRatio"] = game.workshop.get("caravanserai")
            .researched
            ? 0.0035
            : 0;
        },
      },
      {
        name: "mint",
        prices: [
          { name: "minerals", val: 5000 },
          { name: "gold", val: 500 },
          { name: "plate", val: 200 },
        ],
        priceRatio: 1.15,
        effects: {
          goldPerTickCon: -0.005,
          manpowerPerTickCon: -0.75,
          fursPerTickProd: 0.00875,
          ivoryPerTickProd: 0.0021,
          goldMax: 100,
        },
        calculateEffects: function (self, game) {
          self.effects["goldMax"] =
            100 * (1 + game.getEffect("warehouseRatio"));
        },
        lackResConvert: false,
        action: function (self, game) {
          // TODO: How to integrate max manpower with calculateEffects?

          if (self.on < 1) {
            return;
          }
          self.effects["goldPerTickCon"] = -0.005; //~5 smelters
          self.effects["manpowerPerTickCon"] = -0.75;

          const manpower = game.resPool.get("manpower");
          let mpratio = (manpower.maxValue * 0.007) / 100;
          const autocracyBonus =
            game.getEffect("rankLeaderBonusConversion") *
            (game.village.leader ? game.village.leader.rank : 0);

          //hidden 1% boost to mints from village level
          mpratio *= 1 + game.village.map.villageLevel * 0.005;
          mpratio *= 1 + game.getEffect("mintRatio");
          self.effects["fursPerTickProd"] =
            mpratio * (1 + autocracyBonus / 2) * 1.25; //2
          self.effects["ivoryPerTickProd"] =
            mpratio *
            (1 + autocracyBonus / 6) *
            0.3 *
            (1 + game.getEffect("mintIvoryRatio")); //1.5

          const amt = game.resPool.getAmtDependsOnStock(
            [
              { res: "gold", amt: -self.effects["goldPerTickCon"] },
              { res: "manpower", amt: -self.effects["manpowerPerTickCon"] },
            ],
            self.on,
          );
          self.effects["goldPerTickCon"] *= amt;
          self.effects["manpowerPerTickCon"] *= amt;
          self.effects["fursPerTickProd"] *= amt;
          self.effects["ivoryPerTickProd"] *= amt;

          return amt;
        },
        unlockScheme: {
          name: "gold",
          threshold: 24,
        },
      },
      {
        name: "brewery",
        unlockRatio: 0.2,
        prices: [
          { name: "wood", val: 1000 },
          { name: "culture", val: 750 },
          { name: "spice", val: 5 },
          { name: "parchment", val: 375 },
        ],
        priceRatio: 1.5,
        effects: {
          catnipPerTickCon: -1,
          spicePerTickCon: -0.1,
          festivalRatio: 0.01,
          festivalArrivalRatio: 0.001,
          manpowerRatio: 0,
        },
        effectsCalculated: {},
        togglable: true,
        lackResConvert: false,
        calculateEffects: function (self, game) {
          self.effects = {
            catnipPerTickCon:
              -1 * (1 + game.getEffect("breweryConsumptionRatio")),
            spicePerTickCon:
              -0.1 * (1 + game.getEffect("breweryConsumptionRatio")),
            festivalRatio: 0.01,
            festivalArrivalRatio: 0.001,
            manpowerRatio: game.getEffect("breweryPolicyManpowerRatio"),
          };
          self.effectsCalculated = dojo.clone(self.effects);
        },
        action: function (self, game) {
          const amt = game.resPool.getAmtDependsOnStock(
            [
              {
                res: "catnip",
                amt: -self.effectsCalculated["catnipPerTickCon"],
              },
              { res: "spice", amt: -self.effectsCalculated["spicePerTickCon"] },
            ],
            self.on,
          );
          self.effects["catnipPerTickCon"] =
            self.effectsCalculated["catnipPerTickCon"] * amt;
          self.effects["spicePerTickCon"] =
            self.effectsCalculated["spicePerTickCon"] * amt;
          self.effects["festivalRatio"] =
            self.effectsCalculated["festivalRatio"] * amt;
          self.effects["festivalArrivalRatio"] =
            self.effectsCalculated["festivalArrivalRatio"] * amt;
          self.effects["manpowerRatio"] =
            self.effectsCalculated["manpowerRatio"] * amt;
          return amt;
        },
        unlocks: {
          zebraUpgrades: ["darkBrew"],
        },
        unlockScheme: {
          name: "chocolate",
          threshold: 10,
        },
      },
      //-------------------------- Culture -------------------------------
      {
        name: "amphitheatre",
        effects: {
          unhappinessRatio: 0,
          culturePerTickBase: 0,
          cultureMax: 0,
        },
        stages: [
          {
            prices: [
              { name: "wood", val: 200 },
              { name: "minerals", val: 1200 },
              { name: "parchment", val: 3 },
            ],
            priceRatio: 1.15,
            effects: {
              unhappinessRatio: -0.048,
              culturePerTickBase: 0.005,
              cultureMax: 50,
            },
            stageUnlocked: true,
          },
          {
            prices: [
              { name: "iron", val: 1250 },
              { name: "titanium", val: 75 },
            ],
            priceRatio: 1.18,
            effects: {
              unhappinessRatio: -0.75,
              culturePerTickBase: 1,
              cultureMax: 300,
            },
            stageUnlocked: false,
          },
        ],
        action: function (self, game) {
          //very ugly and crappy stuff
          if (self.stage == 1) {
            const btower = self.stages[1] as Required<BuildingStage>;

            btower.effects["culturePerTickBase"] = 1;
            btower.effects["cultureMax"] = 300;

            let energyRatio = game.resPool.energyProd / game.resPool.energyCons;
            if (energyRatio > 1) {
              if (energyRatio > 1.75) {
                energyRatio = 1.75;
              }
              btower.effects["culturePerTickBase"] =
                Math.floor(energyRatio * 1000) / 1000;
              btower.effects["cultureMax"] =
                Math.floor(300 * energyRatio * 1000) / 1000;
            }

            const broadcastTowerRatio = game.getEffect("broadcastTowerRatio");
            const totalRatio =
              (game.space.getBuilding("sattelite").on as number) *
              broadcastTowerRatio;

            btower.effects["culturePerTickBase"] *= 1 + totalRatio;
            btower.effects["cultureMax"] *= 1 + totalRatio;
          }
        },
      },
      {
        name: "chapel",
        prices: [
          { name: "minerals", val: 2000 },
          { name: "culture", val: 250 },
          { name: "parchment", val: 250 },
        ],
        priceRatio: 1.15,
        effects: {
          culturePerTickBase: 0,
          faithPerTickBase: 0,
          cultureMax: 0,
          faithMax: 0,
        },
        calculateEffects: function (self, game) {
          const effects = {
            culturePerTickBase: 0.05,
            faithPerTickBase: 0,
            cultureMax: 200,
            faithMax: 0,
          };
          if (!game.challenges.isActive("atheism")) {
            effects["faithPerTickBase"] = 0.005;
            const frescoes = game.religion.getRU("frescoes");
            if (frescoes.on) {
              //The stripe parameter can be tweaked as needed for the sake of balancing.
              effects["faithMax"] =
                game.getUnlimitedDR(frescoes.on, 1.65 /*stripe*/) *
                game.resPool.get("karma").value;
            }
          }
          self.effects = effects;
        },
      },
      {
        name: "temple",
        prices: [
          { name: "gold", val: 50 },
          { name: "slab", val: 25 },
          { name: "plate", val: 15 },
          { name: "manuscript", val: 10 },
        ],
        priceRatio: 1.15,
        effects: {
          culturePerTickBase: 0,
          faithPerTickBase: 0,
          happiness: 0,
          manpowerMax: 0,
          scienceMax: 0,
          cultureMax: 0,
          faithMax: 0,
        },
        calculateEffects: function (self, game) {
          /** @type {Record<string, number>} */
          let effects;
          if (!game.challenges.isActive("atheism")) {
            if (self.val > 0) {
              game.time.queue.unlockQueueSource("religion");
            }
            effects = {
              culturePerTickBase: 0.1,
              faithPerTickBase: 0,
              happiness: 0,
              manpowerMax: 0,
              scienceMax: 0,
              cultureMax: 0,
              faithMax: 100,
            };

            const theology = game.science.get("theology");
            if (theology.researched) {
              effects["faithPerTickBase"] = 0.0015;
            }

            const stainedGlass = game.religion.getRU("stainedGlass");
            if (stainedGlass.on) {
              effects["culturePerTickBase"] += 0.05 * stainedGlass.on;
            }

            const scholastics = game.religion.getRU("scholasticism");
            if (scholastics.on) {
              effects["scienceMax"] = 400 + 100 * scholastics.on;
            }

            const sunAltar = game.religion.getRU("sunAltar");
            if (sunAltar.on) {
              effects["happiness"] = 0.4 + 0.1 * sunAltar.on;
              effects["faithMax"] += 50 * sunAltar.on;
            }

            const goldenSpire = game.religion.getRU("goldenSpire");
            if (goldenSpire.on) {
              effects["faithMax"] *= 1 + (0.4 + 0.1 * goldenSpire.on);
            }

            const basilica = game.religion.getRU("basilica");
            if (basilica.on) {
              effects["culturePerTickBase"] += 0.2 + 0.05 * (basilica.on - 1);
              effects["cultureMax"] = 75 + 50 * basilica.on;
            }

            const templars = game.religion.getRU("templars");
            if (templars.on) {
              effects["manpowerMax"] = 50 + 25 * templars.on;
            }
          } else {
            effects = {
              culturePerTickBase: 0.1,
            };
          }

          self.effects = effects;
        },
      },
      {
        name: "unicornPasture",
        unlockRatio: 0.3,
        prices: [{ name: "unicorns", val: 2 }],
        priceRatio: 1.75,
        effects: {
          catnipDemandRatio: -0.0015,
          unicornsPerTickBase: 0.001,
          unicornsMax: 0,
        },
        calculateEffects: function (self, game) {
          self.effects["unicornsPerTickBase"] = 0.001;
          if (game.challenges.isActive("unicornTears")) {
            self.effects["unicornsMax"] = 50;
            //If combo of Atheism + Unicorn Tears, compensate for lack of SR bonus:
            if (game.challenges.isActive("atheism")) {
              self.effects["unicornsPerTickBase"] *= 5;
            }
          } else {
            self.effects["unicornsMax"] = 0;
          }
        },
      },
      //----------------------------------- Wonders ----------------------------------------

      {
        name: "ziggurat",
        unlockRatio: 0.01,
        prices: [
          { name: "scaffold", val: 50 },
          { name: "blueprint", val: 1 },
          { name: "megalith", val: 50 },
        ],
        priceRatio: 1.25,
        effects: {
          cultureMaxRatio: 0.08,
          unicornsMax: 0,
          tearsMax: 0,
        },
        calculateEffects: function (self, game) {
          let effects = {
            cultureMaxRatio: 0.08,
            unicornsMax: 0,
            tearsMax: 0,
          };
          if (game.science.getPolicy("nagaRelationsCultists").researched) {
            publish("buildings/buildingChanged", self.name);
            const multiplier = game.getEffect("zigguratTempleEffectPolicy");
            const templeEffects = Object.assign(
              {},
              game.bld.getBuildingExt("temple").meta.effects,
            );

            for (const key in templeEffects) {
              templeEffects[key] *= multiplier;
            }
            //Object.keys(templeEffects).forEach(key => {
            //	templeEffects[key] *= multiplier;
            //});
            effects = Object.assign(effects, templeEffects);
          }
          effects["cultureMaxRatio"] =
            0.08 + game.getEffect("cultureMaxRatioBonus");
          if (game.challenges.isActive("unicornTears")) {
            effects["unicornsMax"] = 700;
            effects["tearsMax"] = 3;
          }
          self.effects = effects;
          if (self.val) {
            game.time.queue.unlockQueueSource("zigguratUpgrades");
          }
        },
      },
      {
        name: "chronosphere",
        prices: [
          { name: "unobtainium", val: 2500 },
          { name: "science", val: 250000 },
          { name: "timeCrystal", val: 1 },
          { name: "blueprint", val: 100 },
        ],
        priceRatio: 1.25,
        effects: {
          temporalParadoxChance: 0.01, //1% chance of Temporal Paradox each season
          resStasisRatio: 0.015, //1.5% of resources will be preserved
          temporalFluxProduction: 0,
          energyConsumption: 0,
        },
        calculateEffects: function (self, game) {
          self.effects["energyConsumption"] = 20;
          self.effects["temporalFluxProduction"] = game.getEffect(
            "temporalFluxProductionChronosphere",
          );
        },
      },
      {
        name: "aiCore",
        unlockRatio: 0.01,
        prices: [
          { name: "antimatter", val: 125 },
          { name: "microchip", val: 25 },
          { name: "science", val: 500000 },
        ],
        priceRatio: 1.15,
        effects: {
          gflopsPerTickBase: 0.02,
          energyConsumption: 2,
        },
        unlockScheme: {
          name: "cyber",
          threshold: 5,
        },
        // TODO Actually "action" is almost always just updating effects (unclear from the name), better separate the 2 concerns: update effects (can be done several times per tick) and perform specific action (only once per tick!)
        // TODO Separation of concerns currently done only for AI Core, Time Boilers and Hydroponics (REQUIRED by non-proportional effect!), will be systematized later
        updateEffects: function (self, game) {
          // Core #1: 2  ; Total:  2  ; Average: 2    =  8/4 = (3*1+5)/4
          // Core #2: 3.5; Total:  5.5; Average: 2.75 = 11/4 = (3*2+5)/4
          // Core #3: 5  ; Total: 10.5; Average: 3.5  = 14/4 = (3*3+5)/4
          // Core #4: 6.5; Total: 17  ; Average: 4.25 = 17/4 = (3*4+5)/4
          // etc.
          self.effects["energyConsumption"] = (3 * self.on + 5) / 4;
          const gflopsPerTickBase =
            0.02 * (1 + game.getEffect("aiCoreProductivness"));
          self.effects["gflopsPerTickBase"] = gflopsPerTickBase;
          self.effects["aiLevel"] = Math.round(
            Math.log(Math.max(game.resPool.get("gflops").value, 1)),
          );
        },
        action: function (self, game) {
          game.resPool.get("gflops").value +=
            self.effects["gflopsPerTickBase"] * self.on;
          self.updateEffects(self, game);
        },
        canSell: function (self, game) {
          if (
            game.science.getPolicy("transkittenism").researched == true ||
            self.effects["aiLevel"] < 15
          ) {
            return true;
          }
          game.systemShockMode = true;
          // Send message since achievement pop takes time or may have already occurred.
          game.msg($I("buildings.aicore.attemptsell"));
          return false;
        },
      },
      //----------------- HoD stuff --------------------------
      {
        name: "zebraOutpost",
        unlockRatio: 0.01,
        prices: [{ name: "bloodstone", val: 1 }],
        priceRatio: 1.35,
        zebraRequired: 5,
        effects: {
          manpowerMax: 5,
          hunterRatio: 0.05,
          zebraPreparations: 0,
        },
        calculateEffects: function (self, game) {
          if (game.workshop.getZebraUpgrade("darkRevolution").researched) {
            self.effects["zebraPreparations"] = game.ironWill ? 1 : 0.1;
            self.effects["zebraPreparations"] *=
              1 + game.getEffect("preparationRatio");
            self.jammed = false;
          }
        },
        jammed: false,
        action: function (self, _game) {
          if (self.val < 1 || self.jammed) {
            return;
          }
          publish("buildings/buildingChanged", self.name);
          self.jammed = true;
        },
      },
      {
        name: "zebraWorkshop",
        unlockRatio: 0.01,
        prices: [{ name: "bloodstone", val: 5 }],
        unlocks: {
          zebraUpgrades: ["darkRevolution"],
        },
        priceRatio: 1.15,
        zebraRequired: 10,
        effects: {
          bloodstoneRatio: 0,
          manpowerMax: 25,
          //"bloodstoneCraftRatio" : 0.01
        },
        calculateEffects: function (self, game) {
          const zebraPreparations = 41 + game.getEffect("zebraPreparations");
          const zebrasMax = game.resPool.get("zebras").maxValue;
          const difference = zebrasMax - zebraPreparations * 0.75;
          if (game.workshop.getZebraUpgrade("bloodstoneInstitute").researched) {
            const unlimited = self.on * (game.ironWill ? 1 : 0.1) * zebrasMax;
            const limit = zebraPreparations;
            self.effects["bloodstoneRatio"] =
              (0.01 * game.getLimitedDR(unlimited, limit)) / self.on;
          }
          if (difference > 0) {
            self.effects["missingZebraPreparations"] = difference;
          } else {
            self.effects["missingZebraPreparations"] = 0;
          }
          if (self.val) {
            game.time.queue.unlockQueueSource("zebraUpgrades");
          }
        },
      },
      {
        name: "zebraForge",
        unlockRatio: 0.01,
        prices: [{ name: "bloodstone", val: 50 }],
        unlocks: {
          crafts: ["bloodstone", "tMythril"],
          zebraUpgrades: ["whispers"],
        },
        priceRatio: 1.15,
        zebraRequired: 50,
        effects: {
          //"bloodstoneCraftRatio" : 0.02,
          tMythrilCraftRatio: 0.01,
          bloodstoneRatio: 0,
          manpowerMax: 50,
          preparationRatio: 0,
          // "zebratradeNormalResChance": 0.1
        },
        calculateEffects: function (self, game) {
          if (game.workshop.getZebraUpgrade("reforgedOutposts").researched) {
            self.effects["preparationRatio"] =
              Math.floor(self.val / 10) / self.val;
          } else {
            self.effects["preparationRatio"] = 0;
          }
          if (game.workshop.getZebraUpgrade("rangefinders").researched) {
            self.effects["bloodstoneRatio"] = 0.01;
          }
          publish("buildings/buildingChanged", self.name);
        },
      },
      {
        name: "stasisPod",
        unlockRatio: 0.01,
        prices: [
          { name: "tMythril", val: 1 },
          { name: "timeCrystal", val: 2 },
          { name: "void", val: 100 },
        ],
        fewZebrasPrices: [
          { name: "eludium", val: 100 },
          { name: "timeCrystal", val: 2 },
          { name: "void", val: 100 },
        ],
        priceRatio: 1.25,
        zebraRequired: 1,
        effects: {
          zebrasMax: 1,
        },
        priceRules: true,
      },
      {
        name: "ivoryTemple",
        defaultUnlockable: true,
        unlockRatio: 0.1,
        prices: [
          { name: "tMythril", val: 1 },
          { name: "ivory", val: 100 },
        ],
        priceRatio: 1.15,
        //zebraRequired: 10,
        effects: {
          ivoryPerTickCon: 0,
          mineralsPerTickProd: 0,
          titaniumPerTickCon: 0,
          alicornPerTickCon: 0,
          tMythrilPerTick: 0,
          manpowerMax: 10,
        },
        lackResConvert: false,
        togglable: true,
        calculateEffects: function (self, game) {
          if (
            game.workshop.getZebraUpgrade("whispers").researched &&
            self.on > 0 &&
            self.isAutomationEnabled == null
          ) {
            self.isAutomationEnabled = true;
          }
        },
        action: function (self, game) {
          if (self.isAutomationEnabled) {
            self.effects = {
              ivoryPerTickCon: -200,
              mineralsPerTickProd: 2,
              titaniumPerTickCon: -2,
              alicornPerTickCon: -0.00002,
              tMythrilPerTick: 0.00005,
              manpowerMax: 10,
            };
          } else {
            self.effects = {
              ivoryPerTickCon: -100,
              mineralsPerTickProd: 1,
              titaniumPerTickCon: 0,
              alicornPerTickCon: 0,
              tMythrilPerTick: 0,
              manpowerMax: 10,
            };
          }
          const amt = game.resPool.getAmtDependsOnStock(
            [
              { res: "ivory", amt: -self.effects["ivoryPerTickCon"] },
              { res: "titanium", amt: -self.effects["titaniumPerTickCon"] },
              { res: "alicorn", amt: -self.effects["alicornPerTickCon"] },
            ],
            self.on,
          );
          self.effects["ivoryPerTickCon"] *= amt;
          self.effects["mineralsPerTickProd"] *= amt;
          self.effects["titaniumPerTickCon"] *= amt;
          self.effects["alicornPerTickCon"] *= amt;
          self.effects["tMythrilPerTick"] *= amt;
        },
      },
    ];
  }
}

window.BuildingData = BuildingData;

export default BuildingData;
