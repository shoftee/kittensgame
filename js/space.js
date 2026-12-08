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
