import { TabManager } from "./TabManager";
import { clone } from "../clone";
import WorkshopData from "../data/workshop-data";

const challengeSensitiveUpgrades: Record<string, WorkshopUpgradeName[]> = {
  pacifism: ["compositeBow", "crossbow", "railgun"],
};

export class WorkshopManager extends TabManager {
  hideResearched: boolean;
  upgrades: WorkshopUpgradeMetadata[];
  crafts: CraftRecipe[];
  zebraUpgrades: ZebraUpgradeMetadata[];
  metaCache: Record<string, WorkshopUpgradeMetadata | ZebraUpgradeMetadata>;

  constructor(game: GamePage) {
    super();

    this.game = game;
    this.hideResearched = false;

    subscribe(
      "challenges/challengeChanged",
      this.onChallengeChanged.bind(this),
    );

    this.upgrades = WorkshopData.createUpgrades();
    this.crafts = WorkshopData.createCrafts();
    this.zebraUpgrades = WorkshopData.createZebraUpgrades();

    this.effectsBase = {
      oilMax: 0,
      scienceMax: 0,
      cultureMax: 0,
      faithMax: 0,
    };

    this.metaCache = {};

    this.registerMeta("research", this.upgrades, null);
    this.registerMeta("research", this.zebraUpgrades, null);
    this.setEffectsCachedExisting();
  }

  onChallengeChanged(name: string): void {
    const upgrades = challengeSensitiveUpgrades[name];
    if (!upgrades) {
      return;
    }
    this.game.updateCaches();
    for (const upgradeName of upgrades) {
      const upgrade = this.get(upgradeName);
      upgrade.calculateEffects?.(upgrade, this.game);
    }
    this.game.updateCaches();
  }

  get(upgradeName: WorkshopUpgradeName): WorkshopUpgradeMetadata;
  get(upgradeName: string): WorkshopUpgradeMetadata | undefined;
  get(upgradeName: string): WorkshopUpgradeMetadata | undefined {
    const upgrade = this.metaCache[upgradeName] as WorkshopUpgradeMetadata;
    if (upgrade) {
      return upgrade;
    }

    for (let i = this.upgrades.length - 1; i >= 0; i--) {
      if (this.upgrades[i].name === upgradeName) {
        this.metaCache[upgradeName] = this.upgrades[i];
        return this.upgrades[i];
      }
    }
    console.error("Failed to get upgrade for id '" + upgradeName + "'");
  }

  getCraft(craftName: CraftName): CraftRecipe;
  getCraft(craftName: string): CraftRecipe | undefined;
  getCraft(craftName: string): CraftRecipe | undefined {
    for (let i = this.crafts.length - 1; i >= 0; i--) {
      if (this.crafts[i].name === craftName) {
        return this.crafts[i];
      }
    }
  }

  getZebraUpgrade(zebraUpgradeName: ZebraUpgradeName): ZebraUpgradeMetadata;
  getZebraUpgrade(zebraUpgradeName: string): ZebraUpgradeMetadata | undefined;
  getZebraUpgrade(zebraUpgradeName: string): ZebraUpgradeMetadata | undefined {
    const zebraUpgrade = this.metaCache[
      zebraUpgradeName
    ] as ZebraUpgradeMetadata;
    if (zebraUpgrade) {
      return zebraUpgrade;
    }
    for (let i = this.zebraUpgrades.length - 1; i >= 0; i--) {
      if (this.zebraUpgrades[i].name === zebraUpgradeName) {
        this.metaCache[zebraUpgradeName] = this.zebraUpgrades[i];
        return this.zebraUpgrades[i];
      }
    }
    console.error("Failed to get upgrade for id '" + zebraUpgradeName + "'");
  }

  resetState(): void {
    for (let i = 0; i < this.upgrades.length; i++) {
      const upgrade = this.upgrades[i];
      if (
        upgrade.name == "mineralHoes" ||
        upgrade.name == "ironHoes" ||
        upgrade.name == "mineralAxes" ||
        upgrade.name == "ironAxes" ||
        upgrade.name == "stoneBarns" ||
        upgrade.name == "reinforcedBarns"
      ) {
        upgrade.unlocked = true;
      } else {
        upgrade.unlocked = false;
      }
      upgrade.researched = false;
    }

    for (let i = 0; i < this.crafts.length; i++) {
      const craft = this.crafts[i];
      if (
        craft.name == "wood" ||
        craft.name == "beam" ||
        craft.name == "slab" ||
        craft.name == "plate" ||
        craft.name == "gear" ||
        craft.name == "scaffold" ||
        craft.name == "manuscript" ||
        craft.name == "megalith"
      ) {
        craft.unlocked = true;
      } else {
        craft.unlocked = false;
      }
      craft.value = 0;
      craft.progress = 0;
      if (typeof craft.progressHandicap == "undefined") {
        craft.progressHandicap = 1;
      }
    }
    for (let i = 0; i < this.zebraUpgrades.length; i++) {
      const zebraUpgrade = this.zebraUpgrades[i];
      zebraUpgrade.researched = false;
      zebraUpgrade.unlocked = false;
    }

    //ugh
    this.getCraft("wood").prices = [{ name: "catnip", val: 100 }];

    this.hideResearched = false;
  }

  save(saveData: SaveData): void {
    saveData.workshop = {
      hideResearched: this.hideResearched,
      upgrades: this.filterMetadata(this.upgrades, [
        "name",
        "unlocked",
        "researched",
      ]),
      crafts: this.filterMetadata(this.crafts, [
        "name",
        "unlocked",
        "value",
        "progress",
      ]),
      zebraUpgrades: this.filterMetadata(this.zebraUpgrades, [
        "name",
        "unlocked",
        "researched",
      ]),
    };
  }

  load(saveData: SaveData): void {
    if (!saveData["workshop"]) {
      return;
    }

    this.hideResearched = saveData.workshop.hideResearched;
    this.loadMetadata(this.upgrades, saveData.workshop.upgrades, "upgrades");
    this.loadMetadata(this.crafts, saveData.workshop.crafts, "crafts");
    this.loadMetadata(
      this.zebraUpgrades,
      saveData.workshop.zebraUpgrades,
      "zebraUpgrades",
    );

    for (let i = 0; i < this.upgrades.length; i++) {
      const upgrade = this.upgrades[i];
      if (upgrade.researched) {
        if (upgrade.handler) {
          upgrade.handler(this.game); //just in case update workshop upgrade effects
        }
        if (upgrade.unlocks) {
          this.game.unlock(upgrade.unlocks);
        }
      }
    }
    for (let i = 0; i < this.zebraUpgrades.length; i++) {
      const zebraUpgrade = this.zebraUpgrades[i];
      if (zebraUpgrade.researched) {
        if (zebraUpgrade.handler) {
          zebraUpgrade.handler(this.game); //just in case update workshop upgrade effects
        }
        if (zebraUpgrade.unlocks) {
          this.game.unlock(zebraUpgrade.unlocks);
        }
      }
    }
  }

  getCraftPrice(craft: CraftRecipe): ResourcePrice[] {
    if (craft.name != "ship" && craft.name != "manuscript") {
      return craft.prices;
    }

    if (
      craft.name == "manuscript" &&
      this.game.science.getPolicy("tradition").researched
    ) {
      return [
        { name: "parchment", val: 20 },
        { name: "culture", val: 300 },
      ];
    }

    //special ship hack
    const prices = clone(craft.prices);
    for (let i = prices.length - 1; i >= 0; i--) {
      if (prices[i].name == "starchart") {
        prices[i].val =
          prices[i].val *
          (1 -
            this.game.getLimitedDR(
              this.game.getEffect("satnavRatio") *
                this.game.space.getBuilding("sattelite").on,
              0.75,
            ));
      }
    }
    return prices;
  }

  craft(
    res: CraftName,
    amt: number,
    suppressUndo?: boolean,
    forceAll?: boolean,
    bypassResourceCheck?: boolean,
  ): boolean {
    const craft = this.getCraft(res);
    const craftRatio = this.game.getResCraftRatio(res);
    amt = Math.ceil(amt);
    const craftAmt = amt * (1 + craftRatio);

    //prevent undo giving free res
    if (amt < 0 && this.game.resPool.get(res).value < Math.abs(craftAmt)) {
      return false;
    }

    const prices = clone(this.getCraftPrice(craft));

    for (let i = prices.length - 1; i >= 0; i--) {
      prices[i].val *= amt;
    }

    if (bypassResourceCheck || this.game.fulfillment.isAffordable(prices)) {
      this.game.resPool.payPrices(prices);
      const actualAmtGained = this.game.resPool.addResEvent(res, craftAmt);
      if (craft.upgrades) {
        this.game.upgrade(craft.upgrades);
      }

      (this.game.stats.getStat("totalCrafts") as Stat).val++;
      this.game.stats.getStatCurrent("totalCrafts").val++;

      if (!suppressUndo) {
        const undo = this.game.registerUndoChange();
        undo.addEvent(
          this.id,
          {
            metaId: res, //Internal ID of the craft recipe & also of the resource that's the product
            resGainedAmt: actualAmtGained,
            resSpent: prices,
          },
          $I("ui.undo.workshop.craft", [
            this.game.getDisplayValueExt(actualAmtGained),
            this.game.resPool.get(res).title,
          ]),
        );
        // (Note: We use res.title instead of craft.label because this way the English version makes consistent grammatical sense.)
      }

      return true;
    } else if (forceAll) {
      //console.log("not enough resources for ", prices, ", crafting as much as possible");
      this.craftAll(res);
      return true;
    } else {
      //console.log("not enough resources for ", prices, ", aborting craft");
      return false;
    }
  }
  //might need a refractor here.
  getConsumptionEngineers(): Record<string, number> {
    const result: Record<string, number> = {};
    let kittenResProductionModifier = this.game.workshop.get("neuralNetworks")
      .researched
      ? 2
      : 1;
    kittenResProductionModifier *= this.game.religion.getHGScalingBonus();
    for (const ind in this.crafts) {
      const craft = this.crafts[ind];
      let kittenResProduction =
        this.game.village.getResProduction()["ES" + craft.name] || 0;
      kittenResProduction *= kittenResProductionModifier;
      if (!kittenResProduction) {
        continue;
      }
      let tierCraftRatio =
        this.game.getEffect("t" + craft.tier + "CraftRatio") +
          this.game.getEffect("UniversalKnowHow") || 0;
      if (tierCraftRatio == 0) {
        tierCraftRatio = 1;
      }

      // One (bonus / handicap) crafts per engineer per 10 minutes
      const effectPerTick =
        (kittenResProduction * tierCraftRatio) /
        (600 * this.game.ticksPerSecond * craft.progressHandicap);
      for (const priceInd in craft.prices) {
        const price = craft.prices[priceInd];
        if (!result[price.name]) {
          result[price.name] = -price.val * effectPerTick;
        } else {
          result[price.name] -= price.val * effectPerTick;
        }
      }
    }
    return result;
  }
  getEffectEngineer(
    resName: ResourceName | PseudoResourceName,
    afterCraft?: boolean,
  ): number {
    const craft = this.getCraft(resName);
    if (craft == null) {
      return 0;
    }

    let kittenResProduction =
      (this.game.village.getResProduction()["ES" + resName] || 0) *
      (this.game.workshop.get("neuralNetworks").researched ? 2 : 1);
    kittenResProduction *= this.game.religion.getHGScalingBonus();

    let tierCraftRatio =
      this.game.getEffect("t" + craft.tier + "CraftRatio") +
        this.game.getEffect("UniversalKnowHow") || 0;
    if (tierCraftRatio == 0) {
      tierCraftRatio = 1;
    }

    // One (bonus / handicap) crafts per engineer per 10 minutes
    const effectPerTick =
      (kittenResProduction * tierCraftRatio) /
      (600 * this.game.ticksPerSecond * craft.progressHandicap);
    return (
      effectPerTick *
      (1 + (afterCraft ? this.game.getResCraftRatio(resName) : 0))
    );
  }

  /**
   * This function un-crafts something.  The idea is that the undo system will delegate any crafting-related
   * undo commands to this function here.
   * If the product of the craft cannot be returned (like, if it's been spent), the undo will fail & nothing will be refunded.
   * Otherwise, the player will get a full refund, regaining the resources that were actually spent.
   * If, in the intervening time (between crafting & getting a refund), the craft ratio changes,
   * 	the refund uses the value that the craft ratio had at the time the original craft was performed.
   * 	(No exploit by changing leaders!)
   * @param data		object	Contains all pertinent information needed to undo the craft.
   * 		metaId: string, name of the resource produced as a result of the craft
   * 		resGainedAmt: number, amount of the resource produced as a result of the craft
   * 		resSpent: array of objects, names & amounts of resources spent as a part of the craft
   * 			Objects have the structure { name: <string>, val: <number> }
   */
  undo(data: {
    metaId: ResourceName;
    resGainedAmt: number;
    resSpent: ResourcePrice[];
  }): void {
    const resPool = this.game.resPool;
    //Fail the un-craft if we cannot get the player a full refund:
    if (resPool.get(data.metaId).value < data.resGainedAmt) {
      this.game.msg(
        $I("workshop.undo.failure", [resPool.get(data.metaId).title]),
        "alert",
        "undo",
        true /*noBullet*/,
      );
      return;
    }
    //Else, player is eligible for a full refund:
    resPool.addResEvent(data.metaId, -data.resGainedAmt);
    data.resSpent.forEach((priceLine) => {
      const amt = resPool.addResEvent(priceLine.name, priceLine.val);
      if (amt) {
        //amt could be 0 due to a rounding error.  In that case, don't show it.
        this.game.msg(
          $I("workshop.undo.regain", [
            this.game.getDisplayValueExt(amt),
            resPool.get(priceLine.name).title,
          ]),
          null,
          "undo",
          true /*noBullet*/,
        );
      }
    });
  }

  //returns a total number of resoruces possible to craft for this recipe
  getCraftAllCount(craftName: CraftName): number {
    const recipe = this.getCraft(craftName);
    const prices = this.getCraftPrice(recipe);
    return Math.floor(this._getCraftAllCountInternal(recipe, prices));
  }

  _getCraftAllCountInternal(
    recipe: CraftRecipe,
    prices: ResourcePrice[],
  ): number {
    let minAmt = Number.MAX_VALUE;
    for (let j = prices.length - 1; j >= 0; j--) {
      const totalRes = this.game.resPool.get(prices[j].name).value;
      const allAmt = totalRes / prices[j].val; // we need fraction here, do floor later
      if (allAmt < minAmt) {
        minAmt = allAmt;
      }
    }
    return minAmt;
  }

  //Crafts maximum possible amount for given recipe name
  craftAll(craftName: CraftName): void {
    const minAmt = this.getCraftAllCount(craftName);
    if (0 < minAmt && minAmt < Number.MAX_VALUE) {
      const craftRatio = this.game.getResCraftRatio(craftName);
      const res = this.game.resPool.get(craftName);
      if (
        this.craft(
          craftName,
          minAmt,
          false /* allow undo */,
          false /* don't force all */,
          true /* bypass resource check */,
        )
      ) {
        this.game.msg(
          $I("workshop.crafted.msg", [
            this.game.getDisplayValueExt(minAmt * (1 + craftRatio)),
            res.title || craftName,
          ]),
          null,
          "craft",
        );
      }
    }
  }

  clearEngineers(): void {
    for (let i = this.crafts.length - 1; i >= 0; i--) {
      this.crafts[i].value = 0;
    }
    this.game.village.sim.clearCraftJobs();
  }

  update(): void {
    this.fastforward(1 / this.game.calendar.ticksPerDay);
  }

  fastforward(daysOffset: number): void {
    const times = daysOffset * this.game.calendar.ticksPerDay;

    //-------------	 this is a poor place for this kind of functionality ------------
    //-------------	todo: move somewhere to bld? ------------------------------------

    this.effectsBase["oilMax"] = Math.floor(
      this.game.resPool.get("tanker").value * 500,
    );

    let scienceMaxCap = this.game.bld.getEffect("scienceMax");
    scienceMaxCap +=
      this.game.getEffect("pyramidSpaceCompendiumRatio") *
      this.game.space.getEffect("scienceMax"); //lets treat trasnfered science max from space same way
    if (this.game.ironWill) {
      scienceMaxCap *= 10;
    }
    if (this.game.prestige.getPerk("codexLeviathanianus").researched) {
      const blackLibrary = this.game.religion.getTU("blackLibrary");
      const ttBoostRatio =
        1 +
        blackLibrary.val *
          (blackLibrary.effects["compendiaTTBoostRatio"] +
            this.game.getEffect("blackLibraryBonus"));
      scienceMaxCap *=
        1 + 0.05 * ttBoostRatio * this.game.religion.transcendenceTier;
    }
    scienceMaxCap += this.game.bld.getEffect("scienceMaxCompendia");

    // there is a lot of ongoing discussing about the necessity of compedia unnerf, and the original intention of ch40krun was never to allow it
    /* // Quadratic increase, so that deep enough run will eventually unnerf the compendia cap
		var darkFutureRatio = Math.max(this.game.calendar.year / this.game.calendar.darkFutureBeginning, 1);
		scienceMaxCap *= darkFutureRatio * darkFutureRatio; */

    const compendiaScienceMax = Math.floor(
      this.game.resPool.get("compedium").value * 10,
    );
    this.effectsBase["scienceMax"] = Math.min(
      compendiaScienceMax,
      scienceMaxCap,
    );

    const cultureBonusRaw = Math.floor(
      this.game.resPool.get("manuscript").value,
    );
    this.effectsBase["cultureMax"] = this.game.getUnlimitedDR(
      cultureBonusRaw,
      0.01,
    );
    this.effectsBase["cultureMax"] *=
      1 + this.game.getEffect("cultureFromManuscripts");

    const faithFromManuscripts = this.game.getEffect("faithFromManuscripts");
    if (faithFromManuscripts > 0) {
      const faithMaxBld = this.game.bld.getEffect("faithMax");
      const unimpededCap = 10000 + faithMaxBld * 0.15;
      const STRIPE = 0.02; //Scaling parameter for UDR
      const threshold = this.game.getInverseUnlimitedDR(unimpededCap, STRIPE);
      if (cultureBonusRaw > threshold) {
        //Above threshold, use harsher logarithmic scaling.
        //Every factor of ×10 increases the effect by 5% (additive),
        //  capped at +900% (tame infinity).
        const scaling = this.game.getLimitedDR(
          1 + 0.021715 * Math.log(cultureBonusRaw / threshold),
          10,
        );
        this.effectsBase["faithMax"] = unimpededCap * scaling;
      } else {
        //Below threshold, use simple UDR.
        this.effectsBase["faithMax"] = this.game.getUnlimitedDR(
          cultureBonusRaw,
          STRIPE,
        );
      }
      //Apply multiplier from policies:
      this.effectsBase["faithMax"] *= faithFromManuscripts;
    } else {
      this.effectsBase["faithMax"] = 0;
    }

    //sanity check
    if (this.game.village.getFreeEngineers() < 0) {
      this.clearEngineers();
    }
    this.craftByEngineers(times);
  }

  craftByEngineers(times: number): void {
    for (let i = 0; i < this.crafts.length; i++) {
      const craft = this.crafts[i];

      const prices = this.getCraftPrice(craft);

      //check and cache if you can't craft even once due to storage limits
      craft.isLimited = this.game.resPool.isStorageLimited(prices);

      if (craft.value == 0) {
        continue;
      }

      let currentProgress =
        Math.max(craft.progress as number, 0) +
        times * this.getEffectEngineer(craft.name, false);
      if (currentProgress >= 1) {
        currentProgress = Math.min(
          currentProgress,
          this._getCraftAllCountInternal(craft, prices),
        );
        const units = Math.floor(currentProgress);
        if (!craft.isLimited && this.craft(craft.name, units, true)) {
          craft.progress = currentProgress - units;
        }
      } else if (this.game.fulfillment.isAffordable(prices, currentProgress)) {
        craft.isLimitedAmt = false;
        craft.progress = currentProgress;
      } else {
        craft.isLimitedAmt = true;
      }
    }
  }

  unlock(upgrade: WorkshopUpgradeMetadata | ZebraUpgradeMetadata): void {
    upgrade.researched = true;

    if (upgrade.handler) {
      upgrade.handler(this.game);
    }

    if (upgrade.unlocks) {
      this.game.unlock(upgrade.unlocks);
    }

    if (upgrade.upgrades) {
      // Hack so the new upgrade's effects are counted
      this.game.upgrade(upgrade.upgrades);
    }
  }

  unlockAll(): void {
    for (const upgradeName in this.upgrades) {
      this.unlock(this.upgrades[upgradeName]);
    }

    for (const craftName in this.crafts) {
      this.crafts[craftName].unlocked = true;
    }
    for (const zebraUpgradeName in this.zebraUpgrades) {
      this.zebraUpgrades[zebraUpgradeName].unlocked = true;
    }
    this.game.msg($I("workshop.all.upgrades.unlocked"));
  }
}

registerClass("classes.managers.WorkshopManager", WorkshopManager);
