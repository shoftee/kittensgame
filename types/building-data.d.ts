type BuildingGroupName =
  | "food"
  | "population"
  | "science"
  | "storage"
  | "resource"
  | "industry"
  | "culture"
  | "other"
  | "megastructures"
  | "zebraBuildings";

type BuildingFilterName =
  "all" | "available" | "allEnabled" | "togglable" | "iw";

// eslint-disable-next-line no-var
declare var BuildingData: {
  getLabel(name: BuildingName, stage?: number): string | undefined;
  getDescription(
    name: BuildingName,
    stage: number | undefined,
    game: GamePage,
  ): string;
  getFlavor(
    name: BuildingName,
    stage: number | undefined,
    game: GamePage,
  ): string | undefined;
  buildingGroups: { name: BuildingGroupName; buildings: BuildingName[] }[];
  buildingsOrder: BuildingName[];
  getGroupTitle(name: BuildingGroupName): string;
  getFilterTitle(name: BuildingFilterName): string;
};
