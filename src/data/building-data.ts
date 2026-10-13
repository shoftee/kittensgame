type TextResolver = (game: GamePage) => string;

interface BuildingText {
  label?: string;
  description?: string | TextResolver;
  flavor?: string | TextResolver;
}

interface BuildingTextEntry extends BuildingText {
  stages?: BuildingText[];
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
): BuildingText | undefined {
  const entry = buildingTexts[name];
  if (!entry) {
    return undefined;
  }
  if (entry.stages) {
    return entry.stages[stage ?? 0] ?? entry;
  }
  return entry;
}

function resolveText(
  value: string | TextResolver | undefined,
  game: GamePage,
): string | undefined {
  return typeof value === "function" ? value(game) : value;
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
}

window.BuildingData = BuildingData;

export default BuildingData;
