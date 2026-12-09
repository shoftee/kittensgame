import { TabManager } from "./TabManager";
import type { RowState } from "../data/row-state";
import { PlanetBuildingBtnController } from "../components/space/PlanetBuildingBtnController";
import SpaceData from "../data/space-data";

/**
 * Behold the bringer of light!
 */
const policySensitiveSpaceBuildings: Record<string, SpaceBuildingName[]> = {
  transkittenism: ["moonBase"],
  militarizeSpace: ["sattelite"],
};

const buildingSensitiveSpaceBuildings: Record<string, SpaceBuildingName[]> = {
  warehouse: ["moonBase", "planetCracker", "cryostation"],
  aiCore: ["moonBase"],
};

const transcendenceUpgradeSensitiveSpaceBuildings: Record<
  string,
  SpaceBuildingName[]
> = {
  blackNexus: ["spaceBeacon"],
};

const zigguratUpgradeSensitiveSpaceBuildings: Record<
  string,
  SpaceBuildingName[]
> = {
  blackPyramid: ["spaceBeacon"],
};

const pactSensitiveSpaceBuildings: Record<string, SpaceBuildingName[]> = {
  pactOfChronicler: ["hrHarvester"],
};

const voidSpaceUpgradeSensitiveSpaceBuildings: Record<
  string,
  SpaceBuildingName[]
> = {
  voidRift: ["hrHarvester"],
};

const spaceBuildingSensitiveSpaceBuildings: Record<
  string,
  SpaceBuildingName[]
> = {
  heatsink: ["containmentChamber"],
  hydroponics: ["terraformingStation"],
  moltenCore: ["tectonic"],
};

export class SpaceManager extends TabManager {
  hideResearched: boolean;
  spaceBuildingsMap: SpaceBuildingName[];
  programs: SpaceUpgradeMetadata[];
  planets: Planet[];
  metaCache: Record<string, SpaceUpgradeMetadata | SpaceBuilding>;

  constructor(game: GamePage) {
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

    this.programs = SpaceData.createPrograms();
    this.planets = SpaceData.createPlanets();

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
            return (
              building.effects[effectName] *
              (building.on as number) *
              spaceRatio
            );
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

  onPolicyResearched(name: string): void {
    const buildings = policySensitiveSpaceBuildings[name];
    if (!buildings) {
      return;
    }
    this.game.updateCaches();
    for (const bldName of buildings) {
      const bld = this.getBuilding(bldName);
      bld.calculateEffects?.(bld, this.game);
      this.game.calendar.cycleEffectsBasics(bld.effects, bld.name);
    }
    this.game.updateCaches();
  }

  onBuildingChanged(name: string): void {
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
          bld.updateEffects?.(bld, this.game);
        }
        this.game.calendar.cycleEffectsBasics(bld.effects, bld.name);
      }
      if (bld.unlockScheme && bld.val >= bld.unlockScheme.threshold) {
        this.game.ui.unlockScheme(bld.unlockScheme.name);
      }
    }
    this.game.updateCaches();
  }

  onTranscendenceUpgradeChanged(name: string): void {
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
          bld.updateEffects?.(bld, this.game);
        }
        this.game.calendar.cycleEffectsBasics(bld.effects, bld.name);
      }
      if (bld.unlockScheme && bld.val >= bld.unlockScheme.threshold) {
        this.game.ui.unlockScheme(bld.unlockScheme.name);
      }
    }
    this.game.updateCaches();
  }

  onZigguratUpgradeChanged(name: string): void {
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
          bld.updateEffects?.(bld, this.game);
        }
        this.game.calendar.cycleEffectsBasics(bld.effects, bld.name);
      }
      if (bld.unlockScheme && bld.val >= bld.unlockScheme.threshold) {
        this.game.ui.unlockScheme(bld.unlockScheme.name);
      }
    }
    this.game.updateCaches();
  }

  onPactChanged(name: string): void {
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
          bld.updateEffects?.(bld, this.game);
        }
        this.game.calendar.cycleEffectsBasics(bld.effects, bld.name);
      }
      if (bld.unlockScheme && bld.val >= bld.unlockScheme.threshold) {
        this.game.ui.unlockScheme(bld.unlockScheme.name);
      }
    }
    this.game.updateCaches();
  }

  onVoidSpaceUpgradeChanged(name: string): void {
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
          bld.updateEffects?.(bld, this.game);
        }
        this.game.calendar.cycleEffectsBasics(bld.effects, bld.name);
      }
      if (bld.unlockScheme && bld.val >= bld.unlockScheme.threshold) {
        this.game.ui.unlockScheme(bld.unlockScheme.name);
      }
    }
    this.game.updateCaches();
  }

  onSpaceBuildingChanged(name: string): void {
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
          bld.updateEffects?.(bld, this.game);
        }
        this.game.calendar.cycleEffectsBasics(bld.effects, bld.name);
      }
      if (bld.unlockScheme && bld.val >= bld.unlockScheme.threshold) {
        this.game.ui.unlockScheme(bld.unlockScheme.name);
      }
    }
    this.game.updateCaches();
  }

  resetState(): void {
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
      planet.routeDays = planet.routeDaysDefault as number;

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

  save(saveData: SaveData): void {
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
          planet.buildings as SpaceBuilding[],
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

  load(saveData: SaveData): void {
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

  update(): void {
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
              const tech = this.game.science.get(bld.requiredTech[i] as TechId);
              if (!tech.researched) {
                isUnlocked = false;
              }
            }
            bld.unlocked = isUnlocked;
          }
        }

        if (
          bld.action &&
          ((bld.val as number) > 0 || bld.name == "entangler")
        ) {
          //Entanglers need to update hashrate level if we import a save that has 0 of them
          const amt = bld.action(bld, this.game);
          if (typeof amt != "undefined") {
            bld.lackResConvert = amt != 1 && bld.on != 0;
          }
          this.game.calendar.cycleEffectsBasics(
            bld.effects as Record<string, number>,
            bld.name,
          );
        }
      }
    }

    for (let i = 0; i < this.programs.length; i++) {
      const program = this.programs[i];

      if ((program.val as number) > 0 && !program.on) {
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

  fastforward(daysOffset: number): void {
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

  getProgram(name: SpaceUpgradeName): SpaceUpgradeMetadata;
  getProgram(name: string): SpaceUpgradeMetadata | undefined;
  getProgram(name: string): SpaceUpgradeMetadata | undefined {
    if (this.metaCache[name]) {
      return this.metaCache[name] as SpaceUpgradeMetadata;
    }

    for (let i = this.programs.length - 1; i >= 0; i--) {
      const program = this.programs[i];
      if (program.name == name) {
        this.metaCache[name] = program;
        return program;
      }
    }
  }

  getBuilding(name: SpaceBuildingName): RowState<SpaceBuilding>;
  getBuilding(name: string): SpaceBuilding | undefined;
  getBuilding(name: string): SpaceBuilding | undefined {
    if (this.metaCache[name]) {
      return this.metaCache[name] as SpaceBuilding;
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

  getPlanet(name: PlanetName): Planet;
  getPlanet(name: string): Planet | undefined;
  getPlanet(name: string): Planet | undefined {
    return this.getMeta(name, this.planets);
  }

  /**
   * This method is probably slow as hell, revisit it
   */
  getAutoProductionRatio(useTransferBonus?: boolean): number {
    let ratio = 1 + this.game.getEffect("spaceRatio");
    if (useTransferBonus) {
      ratio *=
        1 +
        (this.game.bld.getAutoProductionRatio() - 1) *
          this.game.getEffect("prodTransferBonus");
    }

    if (this.game.workshop.get("spaceManufacturing").researched) {
      const factory = this.game.bld.get("factory");
      ratio *=
        1 +
        (factory.on as number) *
          (factory.effects as Record<string, number>)["craftRatio"] *
          0.75;
    }
    return ratio;
  }

  unlockAll(): void {
    for (const i in this.planets) {
      this.planets[i].unlocked = true;
    }

    for (const i in this.programs) {
      this.programs[i].unlocked = true;
    }
    this.game.msg("All space upgrades are unlocked");
  }
  getEffect(effectName: string): number {
    let effect = 0;
    for (let i = 0; i < this.meta.length; i++) {
      const effectMeta = this.getMetaEffect(effectName, this.meta[i]);
      effect += effectMeta;
    }
    return effect;
  }

  undo(data: { action: string; metaId: SpaceBuildingName; val: number }): void {
    if (data.action === "build") {
      const bld = this.getBuilding(data.metaId);
      const props = {
        id: bld.name,
        name: bld.label,
        description: bld.description,
        building: bld.name,
        controller: new PlanetBuildingBtnController(this.game),
      };
      const model = props.controller.fetchModel(props);
      model.refundPercentage = 1.0; //full refund for undo
      props.controller.sellInternal(
        model,
        (model.metadata.val as number) - data.val,
        false /*requireSellLink*/,
      );
    } else if (data.action === "sell") {
      const bld = this.getBuilding(data.metaId);
      const props = {
        id: bld.name,
        name: bld.label,
        description: bld.description,
        building: bld.name,
        controller: new PlanetBuildingBtnController(this.game),
      };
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
