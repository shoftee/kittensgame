// @ts-check
class QueueManager {
  /** @type {GamePage} */
  game = null;
  alphabeticalSort = true;
  /** @type {QueueItem[]} */
  queueItems = [];
  cap = 0;
  baseCap = 3;

  queueLabels = {
    buildings: $I("buildings.tabName"),
    tech: $I("techs.panel.label"),
    upgrades: $I("workshop.upgradePanel.label"),
    policies: $I("policy.panel.label"),
    embassies: $I("trade.embassy.queue.source"),
    religion: $I("religion.panel.orderOfTheSun.label"),
    zebraUpgrades: $I("workshop.zebraUpgradesPanel.label"),
    spaceMission: $I("space.ground.control.label"),
    spaceBuilding: $I("tab.name.space"),
    zigguratUpgrades: $I("religion.panel.ziggurat.label"),
    transcendenceUpgrades: $I("religion.panel.cryptotheology.label"),
    chronoforge: $I("workshop.chronoforge.label"),
    voidSpace: $I("science.voidSpace.label"),
  };

  queueSourcesArr = [{ name: "buildings", label: $I("buildings.tabName") }];

  queueSourcesDefault = {
    buildings: true,
    tech: false,
    upgrades: false,
    policies: false,
    embassies: false,
    religion: false,
    zebraUpgrades: false,
    spaceMission: false,
    spaceBuilding: false,
    zigguratUpgrades: false,
    transcendenceUpgrades: false,
    chronoforge: false,
    voidSpace: false,
  };

  queueSources = {};

  queueNonStackable = [
    "tech",
    "upgrades",
    "policies",
    "zebraUpgrades",
    "spaceMission",
  ];

  constructor(game) {
    this.game = game;
  }

  resetState() {
    this.cap = this.baseCap;
    this.alphabeticalSort = true;
    this.queueItems = [];
    this.queueSources = dojo.clone(this.queueSourcesDefault);
    this.queueSourcesArr = [
      { name: "buildings", label: $I("buildings.tabName") },
    ];
  }

  setAlphabeticalSort(value) {
    this.alphabeticalSort = value;
  }

  /**
   * Returns eta and
   * if the eta was actually calculated.
   * For now ignores per day and per year production.
   * Corruption is also ignored.
   */
  getFirstItemEtaDay() {
    if (this.queueItems.length == 0) {
      return [0, false];
    }
    let eta = 0;
    const element = this.queueItems[0];
    if (!element) {
      // This is probably a null queue item.  Treat it as if it were a valid building that can be built for free.
      // Later on when we update the queue, this null item should be removed & we'll go on to the next.
      return [0, true];
    }
    const modelElement = this.getQueueElementModel(element);
    const prices = modelElement.prices;
    const engineersConsumed = this.game.workshop.getConsumptionEngineers();
    for (const ind in prices) {
      const price = prices[ind];
      const res = this.game.resPool.get(price.name);
      if (res.value >= price.val) {
        // We already have enough of this resource.
        continue;
      }
      if (res.maxValue < price.val) {
        // We don't have enough storage space to ever be able to afford the price.
        return [eta, false];
      }
      const resPerTick = this.game.getResourcePerTick(res.name, true);
      const engineersProduced = this.game.workshop.getEffectEngineer(
        res.name,
        true,
      );
      const deltaPerTick =
        resPerTick + (engineersConsumed[res.name] || 0) + engineersProduced;
      if (deltaPerTick <= 0) {
        // We are losing this resource over time (or not producing any), so we'll never be able to afford the price.
        return [eta, false];
      }
      eta = Math.max(
        eta,
        (price.val - res.value) / deltaPerTick / this.game.calendar.ticksPerDay,
      );
      if (engineersProduced) {
        const countdown =
          1 /
          this.game.workshop.getEffectEngineer(res.name, false) /
          this.game.calendar.ticksPerDay;
        eta = Math.ceil(eta / countdown) * countdown;
      }
    }
    eta = Math.ceil(eta);
    return [eta, true];
  }

  updateQueueSourcesArr() {
    for (const i in this.queueSources) {
      if (!this.queueSources[i]) {
        continue;
      }
      let add_to_arr = true;
      for (const el in this.queueSourcesArr) {
        if (this.queueSourcesArr[el].name == i) {
          add_to_arr = false;
          break;
        }
      }
      if (add_to_arr) {
        this.queueSourcesArr.push({ name: i, label: this.queueLabels[i] });
      }
    }
    //self.queueSourcesArr;
  }

  unlockQueueSource(source) {
    if (this.queueSources[source] === false) {
      this.queueSources[source] = true;
      this.queueSourcesArr.push({
        name: source,
        label: this.queueLabels[source],
      });
    }
  }

  /**
   * Get maximum amount of individual (not grouped) items in the queue (see #queueLength)
   */
  calculateCap() {
    const aiCore = this.game.bld.getBuildingExt("aiCore");
    const capBeforeMultipliers =
      aiCore.meta.on +
      this.game.space.getBuilding("entangler").effects["hashRateLevel"] +
      this.baseCap +
      this.game.getEffect("queueCap");
    return Math.floor(
      capBeforeMultipliers * (1 + this.game.getEffect("queueCapRatio")),
    );
  }

  /**
   * Get a length of all items in the queue (not a lenght of internal queue array)
   * E.g.
   *
   * catnip field (2)
   * mountain (1)
   *
   * Should return a total length of 3
   * */
  queueLength() {
    let length = 0;
    this.queueItems.forEach(function (item) {
      if (item) {
        length += item.value || 1;
      }
      //Else, the item is null or invalid, so don't count it.
    });
    return length;
  }

  addToQueue(name, type, label, event /*optional parameter*/) {
    if (!name || !type) {
      console.error(
        "queueMgr#addToQueue: unable to add item:",
        name,
        type,
        label,
      );
      return;
    }

    if (this.queueLength() >= this.cap) {
      return;
    }

    //SHIFT is used throughout the game for "buy all"; CTRL is used for "buy one batch"
    //The batch size is configurable in the game settings menu (10 by default)
    if (!event) {
      event = {};
    }
    const batchSize = this.game.opts.batchSize || 10;
    let amtToQueue = event.shiftKey
      ? Infinity
      : event.ctrlKey || event.metaKey
        ? batchSize
        : 1;

    //Don't ever queue a non-stackable item in bulk--there's no point!
    if (this.queueNonStackable.includes(type)) {
      amtToQueue = 1;
    }

    //Don't add more than can fit inside the queue cap:
    amtToQueue = Math.min(this.cap - this.queueLength(), amtToQueue);
    if (amtToQueue < 1) {
      return; //Already finished queueing
    }

    //TODO: too complex logic, can we streamline it somehow?
    const lastItem = this.queueItems[this.queueItems.length - 1];
    if (this.queueItems.length > 0 && lastItem && lastItem.name == name) {
      if (this.queueNonStackable.includes(type)) {
        return;
      }
      const valOfItem = (lastItem.value || 1) + amtToQueue;
      lastItem.value = valOfItem;
      return;
    }

    if (!label) {
      label = "$" + name + "$";
    }

    this.queueItems.push({
      name: name,
      type: type,
      label: label,
      value: amtToQueue, //always store size of the queue group, even if it is a single item
    });
  }

  /**
   * Removes an item based on the queue group number (index) and amount
   * @param {*} index
   * @param {*} amt
   *
   * @returns ture if element was removed and false otherwise
   */
  remove(index, amt) {
    if (index < 0 || index >= this.queueItems.length) {
      console.warn("queue#remove - invalid index", index);
      return false;
    }
    const item = this.queueItems[index];
    item.value -= amt;

    if (!item.value) {
      this.queueItems.splice(index, 1);
    }

    return true;
  }

  /**
   * Pushes item back in the queue based on the queue group number (index)
   * @param {*} index
   *
   * @returns true if element was moved successfully and false otherwise
   */
  pushBack(index) {
    if (index < 0 || index >= this.queueItems.length - 1) {
      console.warn("queue#remove - invalid index", index);
      return false;
    }

    const item = this.queueItems[index];
    this.queueItems[index] = this.queueItems[index + 1];
    this.queueItems[index + 1] = item;

    return true;
  }

  /**
   * Pushes item to the front in the queue based on the queue group number (index)
   * @param {*} index
   *
   * @returns true if element was moved successfully and false otherwise
   */
  pushFront(index) {
    if (index < 1 || index >= this.queueItems.length) {
      console.warn("queue#remove - invalid index", index);
      return false;
    }

    const item = this.queueItems[index];
    this.queueItems[index] = this.queueItems[index - 1];
    this.queueItems[index - 1] = item;

    return true;
  }

  /**
   * Return a list of sub-options for a building queue
   * in a form of [{
   *      name: <queue item name>,
   *      label: <display label>
   * }]
   * based on game.time.queue.alphabeticalSort
   *
   * @param {*} type: queue type (buildings, upgrades, etc.). See game.time.queue.queueSources
   * @returns {{name:string, label:string}[]}
   */
  getQueueOptions(type) {
    if (this.alphabeticalSort) {
      return this.getQueueOptionsAlphabetical(type);
    } else {
      return this.getQueueOptionsUnsorted(type);
    }
  }
  /**
   * Return sorted list of sub-options for a building queue
   * in a form of [{
   *      name: <queue item name>,
   *      label: <display label>
   * }]
   *
   *
   * @param {*} type: queue type (buildings, upgrades, etc.). See game.time.queue.queueSources
   * @returns {{name:string, label:string}[]}
   */
  getQueueOptionsAlphabetical(type) {
    return this.getQueueOptionsUnsorted(type).sort(function (a, b) {
      return a.label.localeCompare(b.label);
    });
  }

  /**
   * Return unsorted list of sub-options for a building queue
   * in a form of [{
   *      name: <queue item name>,
   *      label: <display label>
   * }]
   *
   * @param {*} type: queue type (buildings, upgrades, etc.). See game.time.queue.queueSources
   * @returns {QueueOptions[]}
   */
  getQueueOptionsUnsorted(type) {
    const options = [];
    switch (type) {
      case "buildings": {
        const bld = this.game.bld;
        for (const i in bld.buildingsData) {
          const building = bld.buildingsData[i];

          if (!building.unlocked) {
            continue;
          }

          const name = building.name;
          let label = building.label;
          if (building.stages) {
            if (building.stages) {
              label = building.stages[building.stage].label;
            }
          }
          options.push({
            name: name,
            label: label,
          });
        }
        return options;
      }

      case "spaceBuilding": {
        const spaceBuildMap = this.game.space.spaceBuildingsMap;
        for (const i in spaceBuildMap) {
          const building = this.game.space.getBuilding(spaceBuildMap[i]);
          if (building.unlocked) {
            options.push({
              name: building.name,
              label: building.label,
            });
          }
        }
        return options;
      }

      case "zigguratUpgrades": {
        const zigguratUpgrades = this.game.religion.zigguratUpgrades;
        for (const i in zigguratUpgrades) {
          const building = this.game.religion.zigguratUpgrades[i];
          if (building.unlocked) {
            options.push({
              name: building.name,
              label: building.label,
            });
          }
        }
        return options;
      }

      case "transcendenceUpgrades": {
        const transcendenceUpgrades = this.game.religion.transcendenceUpgrades;
        for (const i in transcendenceUpgrades) {
          const building = this.game.religion.transcendenceUpgrades[i];
          if (building.unlocked) {
            options.push({
              name: building.name,
              label: building.label,
            });
          }
        }
        return options;
      }

      case "chronoforge": {
        const chronoforgeUpgrades = this.game.time.chronoforgeUpgrades;
        for (const i in chronoforgeUpgrades) {
          const building = chronoforgeUpgrades[i];
          if (
            building.unlocked &&
            !(building.limitBuild && building.val >= building.limitBuild)
          ) {
            options.push({
              name: building.name,
              label: building.label,
            });
          }
        }
        return options;
      }

      case "voidSpace": {
        const voidSpaceUpgrades = this.game.time.voidspaceUpgrades;
        for (const i in voidSpaceUpgrades) {
          const building = voidSpaceUpgrades[i];
          if (building.name == "usedCryochambers") {
            // ONLY allow queueing of Fix Cryochamber
            // if we have unlocked that feature normally.
            if (
              this.game.workshop.get("chronoforge").researched &&
              building.val != 0
            ) {
              options.push({
                name: building.name,
                label: $I("time.fixCryochambers.label"),
              });
            }
            continue;
          }
          if (building.unlocked) {
            options.push({
              name: building.name,
              label: building.label,
            });
          }
        }
        return options;
      }

      case "tech": {
        const technologies = this.game.science.techs;
        for (const i in technologies) {
          const technology = technologies[i];
          if (technology.unlocked && !technology.researched) {
            options.push({
              name: technology.name,
              label: technology.label,
            });
          }
        }
        return options;
      }

      case "upgrades": {
        const upgrades = this.game.workshop.upgrades;
        for (const i in upgrades) {
          const upgrade = upgrades[i];
          if (upgrade.unlocked && !upgrade.researched) {
            options.push({
              name: upgrade.name,
              label: upgrade.label,
            });
          }
        }
        return options;
      }

      case "zebraUpgrades": {
        const zebraUpgrades = this.game.workshop.zebraUpgrades;
        for (const i in zebraUpgrades) {
          const upgrade = zebraUpgrades[i];
          if (upgrade.unlocked && !upgrade.researched) {
            options.push({
              name: upgrade.name,
              label: upgrade.label,
            });
          }
        }
        return options;
      }

      case "spaceMission": {
        const spaceMissions = this.game.space.programs;
        for (const i in spaceMissions) {
          const program = spaceMissions[i];
          if (program.unlocked && !program.val) {
            options.push({
              name: program.name,
              label: program.label,
            });
          }
        }
        return options;
      }

      case "policies": {
        const policies = this.game.science.policies;
        for (const i in policies) {
          const policy = policies[i];
          if (policy.unlocked && !policy.researched && !policy.blocked) {
            options.push({
              name: policy.name,
              label: policy.label,
            });
          }
        }
        return options;
      }

      case "religion": {
        const religionUpgrades = this.game.religion.religionUpgrades;
        if (this.game.challenges.getChallenge("atheism").active) {
          return options; // just in case
        }
        for (const i in religionUpgrades) {
          const upgrade = religionUpgrades[i];
          if (upgrade.noStackable && upgrade.val) {
            // Already bought item
            continue;
          }
          if (!upgrade.val && this.game.religion.faith < upgrade.faith) {
            // Item is not visible (see religion.js, ReligionBtnController#updateVisible)
            // After purchasing the item at least once previously, it will remain visible
            // even if worship decreases again
            continue;
          }
          options.push({
            name: upgrade.name,
            label: upgrade.label,
          });
        }
        return options;
      }

      case "embassies": {
        if (this.game.prestige.getPerk("treaties").researched) {
          // "Cheapest embassy" quality-of-life feature is unlocked by a Metaphysics upgrade
          options.push({
            name: "cheapest",
            label: $I("trade.embassy.queue.cheapest"),
          });
        }
        this.game.diplomacy.races.forEach(function (race) {
          if (
            race.unlocked &&
            race.embassyPrices /*is truthy iff the race *has* embassies at all*/
          ) {
            options.push({
              name: race.name,
              label: $I("trade.embassy.queue.item", [race.title]),
            });
          }
        });
        return options;
      }

      default:
        return options;
    }
  }

  dropLastItem() {
    const item = this.queueItems[0];
    if (item.value && item.value > 1) {
      item.value -= 1;
    } else {
      this.queueItems.shift();
      publish("ui/update", this.game);
    }
  }

  getQueueElementModel(el) {
    const controllerAndModel = this.getQueueElementControllerAndModel(el);
    if (controllerAndModel) {
      return controllerAndModel.model;
    }
  }

  getQueueElementControllerAndModel(el) {
    let itemMetaRaw = this.game.getUnlockByName(el.name, el.type);
    if (!itemMetaRaw) {
      console.error("invalid queue item:", el);
      return;
    }

    /** @type {any} */
    let props = {
      id: itemMetaRaw.name,
      isInQueue: true,
    };
    let model;
    switch (el.type) {
      case "policies": {
        props.controller = new classes.ui.PolicyBtnController(this.game);
        model = props.controller.fetchModel(props);
        break;
      }

      case "tech": {
        props.controller = new com.nuclearunicorn.game.ui.TechButtonController(
          this.game,
        );
        model = props.controller.fetchModel(props);
        break;
      }

      case "buildings": {
        const bld = new classes.BuildingMeta(itemMetaRaw).getMeta();
        props = {
          key: bld.name,
          name: bld.label,
          description: bld.description,
          building: bld.name,
          isInQueue: true,
        };
        if (typeof bld.stages == "object") {
          props.controller = new classes.ui.btn.StagingBldBtnController(
            this.game,
          );
        } else {
          props.controller = new classes.ui.btn.BuildingBtnModernController(
            this.game,
          );
        }
        model = props.controller.fetchModel(props);
        break;
      }

      case "spaceMission": {
        props.controller =
          new com.nuclearunicorn.game.ui.SpaceProgramBtnController(this.game);
        model = props.controller.fetchModel(props);
        break;
      }

      case "spaceBuilding": {
        props.controller = new classes.ui.space.PlanetBuildingBtnController(
          this.game,
        );
        model = props.controller.fetchModel(props);
        break;
      }

      case "chronoforge": {
        props.controller = new classes.ui.time.ChronoforgeBtnController(
          this.game,
        );
        model = props.controller.fetchModel(props);
        break;
      }

      case "voidSpace": {
        props.controller = new classes.ui.time.VoidSpaceBtnController(
          this.game,
        );
        model = props.controller.fetchModel(props);
        if (el.name == "usedCryochambers") {
          // a bunch of model black magic
          props.controller = new classes.ui.time.FixCryochamberBtnController(
            this.game,
          );
          itemMetaRaw = this.game.getUnlockByName("cryochambers", el.type);
          model.prices = this.game.time.getVSU("usedCryochambers").fixPrices;
          props.controller.updateVisible(model);
          props.controller.updateEnabled(model);
        }
        break;
      }

      case "zigguratUpgrades": {
        props.controller = new com.nuclearunicorn.game.ui.ZigguratBtnController(
          this.game,
        );
        model = props.controller.fetchModel(props);
        break;
      }

      case "religion": {
        props.controller = new com.nuclearunicorn.game.ui.ReligionBtnController(
          this.game,
        );
        model = props.controller.fetchModel(props);
        break;
      }

      case "transcendenceUpgrades": {
        props.controller = new classes.ui.TranscendenceBtnController(this.game);
        model = props.controller.fetchModel(props);
        break;
      }

      case "pacts": {
        props.controller = new com.nuclearunicorn.game.ui.PactsBtnController(
          this.game,
        );
        model = props.controller.fetchModel(props);
        break;
      }

      case "upgrades": {
        props.controller =
          new com.nuclearunicorn.game.ui.UpgradeButtonController(this.game);
        model = props.controller.fetchModel(props);
        break;
      }

      case "zebraUpgrades": {
        props.controller =
          new com.nuclearunicorn.game.ui.ZebraUpgradeButtonController(
            this.game,
          );
        model = props.controller.fetchModel(props);
        break;
      }

      case "embassies": {
        props = {
          race: itemMetaRaw,
          isInQueue: true,
          recalculateCheapestRace: el.name === "cheapest",
        };
        props.controller = new classes.diplomacy.ui.EmbassyButtonController(
          this.game,
        );
        model = props.controller.fetchModel(props);
        break;
      }
    }

    return { controller: props.controller, model: model };
  }

  update() {
    this.cap = this.calculateCap();
    if (!this.queueItems.length) {
      return;
    }
    const el = this.queueItems[0];
    if (!el) {
      console.warn("null queue item, skipping");
      this.queueItems.shift();
      publish("ui/update", this.game);
      return;
    }

    const controllerAndModel = this.getQueueElementControllerAndModel(el);
    if (
      !controllerAndModel ||
      !controllerAndModel.controller ||
      !controllerAndModel.model
    ) {
      console.error(el.name + " of " + el.type + " queing is not supported!");
      this.queueItems.shift();
      publish("ui/update", this.game);
      return;
    }

    const result = controllerAndModel.controller.buyItem(
      controllerAndModel.model,
      { boughtByQueue: true },
    );
    const wasItemBought = result.itemBought;
    const resultOfBuyingItem = { reason: result.reason };

    if (
      typeof wasItemBought !== "boolean" ||
      typeof resultOfBuyingItem !== "object"
    ) {
      console.error(
        "Invalid result after attempting to buy item via queue",
        resultOfBuyingItem,
      );
      return;
    }

    // String explaining *why* we failed to buy the item
    const reason = resultOfBuyingItem.reason;

    // Depending on the result, do something different:
    if (wasItemBought) {
      // Item successfully purchased!  Remove it from the queue because we did it :D
      this.dropLastItem();
      publish("ui/update", this.game);
      //console.log("Successfully built " + el.name + " using the queue because " + reason);
    } else {
      if (this._isReasonToSkipItem(reason)) {
        this.dropLastItem();
        publish("ui/update", this.game);
        //console.log("Dropped " + el.name + " from the queue because " + reason);
      } else {
        //console.log("Tried to build " + el.name + " using the queue, but failed because " + reason);
      }
    }
  }

  /**
   * Determines whether or not we should silently remove an item from the queue
   * based on the reason WHY we can't buy it.
   * @param reason {string} containing a code passed to the callback function
   * @return {boolean} If true, the item should be removed from the queue. If false, the queue should wait until we are able to purchase the item. */
  _isReasonToSkipItem(reason) {
    if (
      reason == "paid-for" ||
      reason == "item-is-free" ||
      reason == "dev-mode"
    ) {
      //These are used as reasons why we DID purchase the item.
      //If we DID purchase the item, of course we want it removed from the queue!
      return true;
    }
    if (
      reason == "already-bought" ||
      reason == "blocked" ||
      reason == "player-denied"
    ) {
      //These are good reasons the queue should skip over the item entirely.
      return true;
    }
    //Else, most likely we just can't afford the item yet.
    return false;
  }

  /**
   * This function is to be called whenever a building is deltagraded.
   * This function iterates through all queue items with the same internal ID as the
   * deltagraded building & updates their labels to match the new version.
   *
   * @param itemName {string} The ID of whichever building was deltagraded.
   */
  onDeltagrade(itemName) {
    const buildingsManager = this.game.bld;
    this.queueItems.forEach(function (item) {
      if (!item || item.name !== itemName) {
        return;
      }

      // Else, we have here a valid queue item matching the name of what was deltagraded.
      if (item.type === "buildings") {
        const building = buildingsManager.getBuildingExt(itemName).meta;
        let newLabel = building.label;
        if (building.stages) {
          newLabel = building.stages[building.stage].label;
        }
        item.label = newLabel;
      }
    });
  }
}

registerClass("classes.queue.manager", QueueManager);

class QueueTab extends com.nuclearunicorn.game.ui.tab {
  update() {
    this.updateTab();
  }

  updateTab() {
    this.tabName = $I("tab.name.queue");
    const queueManager = this.game.time.queue;

    this.tabName += "(" + queueManager.queueLength() + ")";

    publish("ui/refreshTabNames", [this.game]);
  }
}

registerClass("classes.tab.QueueTab", QueueTab);
