import { TabManager } from "./TabManager";

export class VoidManager extends TabManager {
  faction: string | null = null;
  voidUpgrades: UpgradeMetadata[] = [
    {
      name: "spaceCathedral",
      label: $I("void.spaceCathedral.label"),
      description: $I("void.spaceCathedral.desc"),
      prices: [{ name: "relic", val: 1 }],
      researched: false,
    },
  ];

  constructor(game: GamePage) {
    super();

    this.game = game;
    this.registerMeta("stackable", this.voidUpgrades, null);
  }

  save(saveData: SaveData): void {
    saveData.void = {
      vu: this.filterMetadata(this.voidUpgrades, [
        "name",
        "val",
        "on",
        "unlocked",
      ]),
      faction: this.faction,
    };
  }

  load(saveData: SaveData): void {
    if (!saveData.void) {
      return;
    }

    this.faction = saveData.void.faction || null;
  }

  update(): void {}

  resetState(): void {}

  getVU(name: string): UpgradeMetadata | undefined {
    return this.getMeta(name, this.voidUpgrades);
  }
}

registerClass("classes.managers.VoidManager", VoidManager);
