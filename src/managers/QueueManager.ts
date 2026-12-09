import type { ButtonController } from "../components/ButtonController";
import { clone } from "../clone";
import { PolicyBtnController } from "../components/science/PolicyBtnController";
import { TechButtonController } from "../components/science/TechButtonController";
import { SpaceProgramBtnController } from "../components/space/SpaceProgramBtnController";
import { PlanetBuildingBtnController } from "../components/space/PlanetBuildingBtnController";
import { ChronoforgeBtnController } from "../components/time/ChronoforgeBtnController";
import { VoidSpaceBtnController } from "../components/time/VoidSpaceBtnController";
import { ZigguratBtnController } from "../components/religion/ZigguratBtnController";
import { OrderOfTheSunBtnController } from "../components/religion/OrderOfTheSunBtnController";
import { TranscendenceBtnController } from "../components/religion/TranscendenceBtnController";
import { PactsBtnController } from "../components/religion/PactsBtnController";
import { UpgradeButtonController } from "../components/workshop/UpgradeButtonController";
import { ZebraUpgradeButtonController } from "../components/workshop/ZebraUpgradeButtonController";
import { BuildingMeta } from "./BuildingsManager";
import { StagingBldBtnController } from "../components/buildings/StagingBldBtnController";
import { BuildingBtnModernController } from "../components/buildings/BuildingBtnModernController";
import { EmbassyButtonController } from "../components/trade/EmbassyButtonController";
import { FixCryochamberBtnController } from "../components/time/FixCryochamberBtnController";
import BuildingData from "../data/building-data";
import PolicyData from "../data/policy-data";
import TechData from "../data/tech-data";

export class QueueManager {
  game: GamePage;
  alphabeticalSort = true;
  queueItems: QueueItem[] = [];
  cap = 0;
  baseCap = 3;

  queueLabels: Record<string, string> = {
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

  queueSourcesArr: QueueOptions[] = [
    { name: "buildings", label: $I("buildings.tabName") },
  ];

  queueSourcesDefault: Record<string, boolean> = {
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

  queueSources: Record<string, boolean> = {};

  queueNonStackable: string[] = [
    "tech",
    "upgrades",
    "policies",
    "zebraUpgrades",
    "spaceMission",
  ];

  controllerFactories: Record<string, (game: GamePage) => ButtonController> = {
    policies: (game) => new PolicyBtnController(game),
    tech: (game) => new TechButtonController(game),
    spaceMission: (game) => new SpaceProgramBtnController(game),
    spaceBuilding: (game) => new PlanetBuildingBtnController(game),
    chronoforge: (game) => new ChronoforgeBtnController(game),
    voidSpace: (game) => new VoidSpaceBtnController(game),
    zigguratUpgrades: (game) => new ZigguratBtnController(game),
    religion: (game) => new OrderOfTheSunBtnController(game),
    transcendenceUpgrades: (game) => new TranscendenceBtnController(game),
    pacts: (game) => new PactsBtnController(game),
    upgrades: (game) => new UpgradeButtonController(game),
    zebraUpgrades: (game) => new ZebraUpgradeButtonController(game),
  };

  constructor(game: GamePage) {
    this.game = game;
  }

  resetState(): void {
    this.cap = this.baseCap;
    this.alphabeticalSort = true;
    this.queueItems = [];
    this.queueSources = clone(this.queueSourcesDefault);
    this.queueSourcesArr = [
      { name: "buildings", label: $I("buildings.tabName") },
    ];
  }

  setAlphabeticalSort(value: boolean): void {
    this.alphabeticalSort = value;
  }

  /**
   * Returns eta and
   * if the eta was actually calculated.
   * For now ignores per day and per year production.
   * Corruption is also ignored.
   */
  getFirstItemEtaDay(): [number, boolean] {
    if (this.queueItems.length == 0) {
      return [0, false];
    }
    const element = this.queueItems[0];
    if (!element) {
      // This is probably a null queue item.  Treat it as if it were a valid building that can be built for free.
      // Later on when we update the queue, this null item should be removed & we'll go on to the next.
      return [0, true];
    }
    const modelElement = this.getQueueElementModel(element);
    const fulfillment = this.game.fulfillment.computePriceFulfillment(
      (modelElement as ButtonTooltipModel).prices,
    );
    const never = fulfillment.lines.some(
      (line) => line.shortfall > 0 && (line.valOverCap || line.eta === 0),
    );
    if (never) {
      return [0, false];
    }
    const etaTicks = fulfillment.lines.reduce(
      (max, line) => Math.max(max, line.eta),
      0,
    );
    const etaDays = Math.ceil(etaTicks / this.game.calendar.ticksPerDay);
    return [etaDays, true];
  }

  updateQueueSourcesArr(): void {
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

  unlockQueueSource(source: QueueItemType): void {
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
  calculateCap(): number {
    const aiCore = this.game.bld.getBuildingExt("aiCore");
    const capBeforeMultipliers =
      (aiCore.meta.on as number) +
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
  queueLength(): number {
    let length = 0;
    this.queueItems.forEach(function (item) {
      if (item) {
        length += item.value || 1;
      }
      //Else, the item is null or invalid, so don't count it.
    });
    return length;
  }

  addToQueue(
    name: string,
    type: string,
    label: string,
    event?: {
      shiftKey?: boolean;
      ctrlKey?: boolean;
      metaKey?: boolean;
    } /*optional parameter*/,
  ): void {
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
      type: type as QueueItemType,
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
  remove(index: number, amt: number): boolean {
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
  pushBack(index: number): boolean {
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
  pushFront(index: number): boolean {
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
  getQueueOptions(type: string): QueueOptions[] {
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
  getQueueOptionsAlphabetical(type: string): QueueOptions[] {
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
  getQueueOptionsUnsorted(type: string): QueueOptions[] {
    const options: QueueOptions[] = [];
    switch (type) {
      case "buildings": {
        const bld = this.game.bld;
        for (const i in bld.buildingsData) {
          const building = bld.buildingsData[i];

          if (!building.unlocked) {
            continue;
          }

          options.push({
            name: building.name,
            label: BuildingData.getLabel(
              building.name,
              building.stage,
            ) as string,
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
            !(
              building.limitBuild &&
              (building.val as number) >= building.limitBuild
            )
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
              label: TechData.getLabel(technology.name),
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
              label: PolicyData.getLabel(policy.name),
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

  dropLastItem(): void {
    const item = this.queueItems[0];
    if (item.value && item.value > 1) {
      item.value -= 1;
    } else {
      this.queueItems.shift();
      publish("ui/update", this.game);
    }
  }

  getQueueElementModel(el: QueueItem): ButtonTooltipModel | undefined {
    const controllerAndModel = this.getQueueElementControllerAndModel(el);
    if (controllerAndModel) {
      return controllerAndModel.model;
    }
  }

  getQueueElementControllerAndModel(
    el: QueueItem,
  ): QueueElementControllerAndModel | null {
    const itemMetaRaw = this.game.getUnlockByName(el.name, el.type);
    if (!itemMetaRaw) {
      console.error("invalid queue item:", el);
      return null;
    }

    let props: Record<string, unknown> = {
      id: itemMetaRaw.name,
      isInQueue: true,
    };
    let controller;
    switch (el.type) {
      case "buildings": {
        const bld = new BuildingMeta(itemMetaRaw as Building).getMeta();
        props = {
          key: bld.name,
          building: bld.name,
          isInQueue: true,
        };
        controller =
          typeof bld.stages == "object"
            ? new StagingBldBtnController(this.game)
            : new BuildingBtnModernController(this.game);
        break;
      }

      case "embassies": {
        props = {
          race: itemMetaRaw,
          isInQueue: true,
          recalculateCheapestRace: el.name === "cheapest",
        };
        controller = new EmbassyButtonController(this.game);
        break;
      }

      default: {
        if (
          !Object.prototype.hasOwnProperty.call(
            this.controllerFactories,
            el.type,
          )
        ) {
          return null;
        }
        controller = this.controllerFactories[el.type](this.game);
      }
    }

    let model;
    if (el.type == "voidSpace" && el.name == "usedCryochambers") {
      // The item is keyed as the VSU id `usedCryochambers`, but that VSU is
      // unbuildable. The action we want here is 'Fix Cryochamber', hence this
      // switch-up here.
      controller = new FixCryochamberBtnController(this.game);
      model = controller.fetchModel({ isInQueue: true });
    } else {
      model = controller.fetchModel(props);
    }

    return { controller, model };
  }

  update(): void {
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
    const controller = controllerAndModel?.controller;
    const model = controllerAndModel?.model;
    if (!controller || !model) {
      console.error(el.name + " of " + el.type + " queing is not supported!");
      this.queueItems.shift();
      publish("ui/update", this.game);
      return;
    }

    const result = controller.buyItem(model, { boughtByQueue: true });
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
  _isReasonToSkipItem(reason: string): boolean {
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
  onDeltagrade(itemName: string): void {
    const buildingsManager = this.game.bld;
    this.queueItems.forEach(function (item) {
      if (!item || item.name !== itemName) {
        return;
      }

      // Else, we have here a valid queue item matching the name of what was deltagraded.
      if (item.type === "buildings") {
        const building = buildingsManager.getBuildingExt(
          itemName as BuildingName,
        ).meta;
        item.label = BuildingData.getLabel(
          building.name,
          building.stage,
        ) as string;
      }
    });
  }
}

registerClass("classes.queue.manager", QueueManager);
