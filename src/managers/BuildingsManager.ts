import { TabManager } from "./TabManager";
import type { RowState } from "../data/row-state";
import { StagingBldBtnController } from "../components/buildings/StagingBldBtnController";
import { BuildingBtnModernController } from "../components/buildings/BuildingBtnModernController";
import BuildingData from "../data/building-data";

type MetaRecord = Building & Record<string, unknown>;
type StageRecord = BuildingStage & Record<string, unknown>;

/**
 * Metadata wrapper, move to the core?
 **/
export class Metadata {
  meta: MetaRecord;

  constructor(meta: Building) {
    if (!meta) {
      throw "Building metadata must be provided for classes.Building instance";
    }
    this.meta = meta as MetaRecord;
  }

  getMeta(): Building {
    return this.meta;
  }

  get(attr: string): unknown {
    return this.meta[attr];
  }

  set(attr: string, val: unknown): void {
    this.meta[attr] = val;
  }
}

registerClass("classes.Metadata", Metadata);

/**
 * On a second thought, using meta wrappers/adapters does not seems like a such good idea.
 * We probably should have an model class governed by a metadata, not an adapter
 */
export class BuildingMeta extends Metadata {
  _metaCache: MetaRecord | null = null;
  _metaCacheStage: number | null | undefined = null;

  // We need to avoid to use the function since it is slow, use get method intead which should be faster
  getMeta(): Building {
    const bld = this.meta;
    if (bld.stage !== this._metaCacheStage) {
      // invalidate cache if the stage has changed
      this._metaCache = null;
    }
    if (this._metaCache) {
      return this._metaCache;
    }

    if (bld.stages) {
      // some specific hack for stagable buildings
      if ((bld.stage as number) >= bld.stages.length) {
        bld.stage = bld.stages.length - 1;
      }
      const currentStage = bld.stages[bld.stage || 0] as StageRecord;

      const copy: Record<string, unknown> = {};
      for (const attr in bld) {
        if (Object.prototype.hasOwnProperty.call(bld, attr)) {
          copy[attr] = bld[attr];
        }
      }

      for (const attr in currentStage) {
        if (Object.prototype.hasOwnProperty.call(currentStage, attr)) {
          copy[attr] = currentStage[attr];
        }
      }

      this._metaCache = copy as MetaRecord;
      this._metaCacheStage = bld.stage;
    } else {
      this._metaCache = bld;
      this._metaCacheStage = bld.stage;
    }
    return this._metaCache;
  }

  /**
   * Strongly encourage to use this function for faster access
   */
  get(attr: string): unknown {
    const bld = this.meta;
    if (bld.stage !== this._metaCacheStage) {
      // invalidate cache if the stage has changed
      this._metaCache = null;
    }
    if (this._metaCache) {
      return this._metaCache[attr];
    }

    if (bld.stages) {
      // some specific hack for stagable buildings
      if ((bld.stage as number) >= bld.stages.length) {
        bld.stage = bld.stages.length - 1;
      }
      const currentStage = bld.stages[bld.stage || 0] as StageRecord;
      if (!Object.prototype.hasOwnProperty.call(currentStage, attr)) {
        return bld[attr];
      } else {
        return currentStage[attr];
      }
    }
    return bld[attr];
  }

  set(attr: string, value: unknown): void {
    const bld = this.meta;
    if (bld.stages) {
      const stage = bld.stages[bld.stage || 0] as StageRecord;

      // try to set stage attribute if defined in metadata
      if (stage[attr] != undefined) {
        stage[attr] = value;
        return;
      }
    }
    this.meta[attr] = value;
    if (this._metaCache) {
      if (attr === "stage") {
        this._metaCache = null;
      } else {
        this._metaCache[attr] = value;
      }
    }
  }
}

registerClass("classes.BuildingMeta", BuildingMeta);

const policySensitiveBuildings: Record<string, BuildingName[]> = {
  monarchy: ["factory"],
  fullIndustrialization: ["factory"],
  transkittenism: ["library"],
  militarizeSpace: ["observatory"],
  lizardRelationsEcologists: ["magneto"],
  sharkRelationsBotanists: ["biolab", "brewery"],
  griffinRelationsMachinists: ["steamworks"],
  nagaRelationsMasons: ["quarry"],
  nagaRelationsCultists: ["ziggurat"],
  dragonRelationsPhysicists: ["harbor"],
  stoicism: ["brewery"],
  frugality: ["mint"],
};

const buildingSensitiveBuildings: Record<string, BuildingName[]> = {
  aqueduct: ["magneto"],
  library: ["biolab", "observatory"],
  observatory: ["library"],
  biolab: ["library"],
  reactor: ["harbor"],
  temple: ["ziggurat"],
  ziggurat: ["temple"],
  aiCore: ["library"],
  chronosphere: ["stasisPod"],
  zebraOutpost: ["zebraWorkshop"],
  zebraWorkshop: ["zebraWorkshop"],
  zebraForge: ["zebraOutpost"],
  stasisPod: ["zebraOutpost"],
};

const religionUpgradeSensitiveBuildings: Record<string, BuildingName[]> = {
  scholasticism: ["temple", "ziggurat"],
  goldenSpire: ["temple", "ziggurat"],
  sunAltar: ["temple", "ziggurat"],
  stainedGlass: ["temple", "ziggurat"],
  basilica: ["temple", "ziggurat"],
  templars: ["temple", "ziggurat"],
  frescoes: ["chapel"],
};

const zigguratUpgradeSensitiveBuildings: Record<string, BuildingName[]> = {
  unicornGraveyard: ["ziggurat"],
};

const spaceBuildingSensitiveBuildings: Record<string, BuildingName[]> = {
  sattelite: ["observatory"],
};

export class BuildingsManager extends TabManager {
  metaCache: Record<string, BuildingMeta>;
  groupBuildings: boolean;
  twoRows: boolean;
  cathPollution: number;
  cathPollutionPerTick: number;
  buildingsData: RowState<Building>[];
  pollutionEffects: Record<string, number>;

  constructor(game: GamePage) {
    super();

    this.game = game;
    this.metaCache = {};

    subscribe("science/policyResearched", this.onPolicyResearched.bind(this));
    subscribe("buildings/buildingChanged", this.onBuildingChanged.bind(this));
    subscribe(
      "religion/religionUpgradeChanged",
      this.onReligionUpgradeChanged.bind(this),
    );
    subscribe(
      "religion/zigguratUpgradeChanged",
      this.onZigguratUpgradeChanged.bind(this),
    );
    subscribe("space/buildingChanged", this.onSpaceBuildingChanged.bind(this));

    this.groupBuildings = false;
    this.twoRows = false;

    //pollution things
    this.cathPollution = 0;
    this.cathPollutionPerTick = 0;

    /***
     ** STACKABLE BUILDINGS'S SPEC **
     *
     * For:
     *
     * game.bld.buildingsData
     * game.religion.zigguratUpgrades
     * game.religion.religionUpgrades
     * game.religion.transcendenceUpgrades
     * game.space.programs
     * for each buildings of game.space.planets
     * game.time.chronoforgeUpgrades
     * game.time.voidspaceUpgrades
     *
     * Keys:
     *
     * OPTIONAL: things can be setted or not
     * AUTOMATIC: things must be setted by using resetStateStackable()
     * Every value can be setted by resetState whereas a hard-value.
     *
     * Spec:
     *
     * name MANDATORY: string identifier for coding
     *
     * stages OPTIONAL: object containing at least the setting of two stages. Each stage is a normal building with those differences :
     * 	• stageUnlocked: which stage is set at the begining (one of stages has stageUnlocked == true, others stageUnlocked == false)
     * 	• do not set name, calculateEffects neither action : it must be set only in "principal" building
     * 	• set prices, priceRatio and effects (stage's effects must be set in "principal" building too, see effects spec here)
     * stage MANDATORY if stages: number selecting building's stage
     *
     * unlocked MANDATORY: boolean defining if the building is available for the player or not
     * unlockable MANDATORY: if true, building will be unlocked automatically once resources are available.
     * defaultUnlockable OPTIONAL: if true, building will always be unlockable.
     * unlockRatio OPTIONAL: boolean defining percentage of price you must have in stock to unlocked the buiding (see price spec here)
     * requiredTech OPTIONAL: list of technologies in game.science which must be researched to unlocked the building
     *
     * price MANDATORY: list containing lines of prices :
     *  • line of price is formatted like { name : "resourceName", val: resourceNeed }
     * priceRatio MANDATORY: number multiplying price val in function of how many buildings you have already built (see val spec here)
     *
     * val AUTOMATIC: number defining how many buildings are built
     * on AUTOMATIC: number defining how many buildings are used
     *
     * togglable AUTOMATIC: boolean defining if on can be modifiy between 0 AND val by the player
     * togglableOnOff AUTOMATIC: boolean defining if on can be modifiy either 0 OR val by the player
     *
     * unlocks OPTIONAL: list, at each construction, calls game.unlock() with variables in unlocks to unlock parts of the game
     *
     * effects MANDATORY: object containing static effects of the building AND all effects set in calculateEffects stages with a val of 0 AND all effects set in action with a basic value (to display when there is no building)
     * calculateEffects OPTIONAL: function called by game.upgrade() to calculated some effects. Effects calculate here can't be calculated in action too. Don't forget to check every possibilities (mandatory "else" if there is an "if" for example).
     * action OPTIONAL: function called each tick to calculated some effects. Effects calculate here can't be calculated in calculatedEffects too. Don't forget to check every possibilities (mandatory "else" if there is an "if" for example). Do not abuse, may have negative performance impact.
     *
     * jammed OPTIONAL: boolean checking the possibility to enable or disable a part of action's code. This variable can't be changed by the player.
     * isAutomationEnabled OPTIONAL: boolean checking the possibility to enable or disable a part of action's code. This variable can be changed by the player.
     * lackResConvert MANDATORY if conversion in action: boolean checking if conversions are full or not, it's for UI.
     *
     * breakIronWill OPTIONAL: if true, at the first construction, it will break Iron Will mod
     * noStackable OPTIONAL: if true, button associated will have the behavior of a BuildingResearchBtn whereas of a BuildingStackableBtn (used when a researched behavior is changed during the game into a stackable behavior like religion's upgrades)
     *
     */

    this.buildingsData = BuildingData.createBuildings() as RowState<Building>[];

    this.effectsBase = {
      catnipMax: 5000,
      woodMax: 200,
      mineralsMax: 250,
      coalMax: 60,
      ironMax: 50,
      titaniumMax: 2,
      goldMax: 10,
      oilMax: 1500,
      uraniumMax: 250,
      unobtainiumMax: 150,
      antimatterMax: 100,
      manpowerMax: 100,
      scienceMax: 250,
      cultureMax: 100,
      faithMax: 100,
      hutFakeBought: 0,
      logHouseFakeBought: 0,
      mansionFakeBought: 0, //these 3 are for Post Apocalypse pollution based housing cost increase — using getEffect instead of special handling
    };
    this.pollutionEffects = {
      catnipPollutionRatio: 0,
      pollutionHappines: 0,
      solarRevolutionPollution: 0,
      pollutionDissipationRatio: 1e-7,
      pollutionArrivalSlowdown: 0,
    };

    this.registerMeta(false, this.buildingsData, {
      getEffect: function (bld: RowState<Building>, effectName: string) {
        let effect = 0;
        //var bldMeta = self.getBuildingExt(bld.name);
        //var effectValue = bldMeta.get("effects")[effectName];
        let effectValue;
        if (bld.stages) {
          //some specific hack for stagable buildings
          if ((bld.stage as number) >= bld.stages.length) {
            bld.stage = bld.stages.length - 1;
          }
          const currentStage = bld.stages[bld.stage || 0];
          if (currentStage.effects) {
            effectValue = currentStage.effects[effectName];
          } else {
            effectValue = bld.effects[effectName];
          }
        } else {
          effectValue = bld.effects[effectName];
        }

        // Need a better way to do this...
        if (effectName == "coalRatioGlobal") {
          effect = effectValue;
          // Max effects and Ratio effects depends on constructed buildings
        } else if (
          (effectName.indexOf("Max", effectName.length - 3) != -1 &&
            bld.name != "library") ||
          (bld.name == "biolab" &&
            effectName.indexOf("Ratio", effectName.length - 5) != -1)
        ) {
          effect = effectValue * bld.val;
        } else {
          effect = effectValue * bld.on;
          if (bld.name == "magneto" && effectName == "magnetoRatio") {
            effect += effectValue * (bld.getPhantomMagnetos?.(bld, game) ?? 0);
          }
        }

        //probably not the best place to handle this mechanics
        //----------- move to separate part? -----------
        if (
          (effectName == "productionRatio" || effectName == "magnetoRatio") &&
          game.resPool.energyCons > game.resPool.energyProd
        ) {
          effect *= game.resPool.getEnergyDelta();
        }

        return effect;
      },
    });
    this.setEffectsCachedExisting();
  }

  onPolicyResearched(name: string): void {
    const buildings = policySensitiveBuildings[name];
    if (!buildings) {
      return;
    }
    this.game.updateCaches();
    for (const bldName of buildings) {
      const bld = this.get(bldName);
      bld.calculateEffects?.(bld, this.game);
    }
    this.game.updateCaches();
  }

  onBuildingChanged(name: string): void {
    const buildings = buildingSensitiveBuildings[name];
    if (!buildings) {
      return;
    }
    this.game.updateCaches();
    for (const bldName of buildings) {
      const bld = this.get(bldName);
      bld.calculateEffects?.(bld, this.game);
    }
    this.game.updateCaches();
  }

  onReligionUpgradeChanged(name: string): void {
    const buildings = religionUpgradeSensitiveBuildings[name];
    if (!buildings) {
      return;
    }
    this.game.updateCaches();
    for (const bldName of buildings) {
      const bld = this.get(bldName);
      bld.calculateEffects?.(bld, this.game);
    }
    this.game.updateCaches();
  }

  onZigguratUpgradeChanged(name: string): void {
    const buildings = zigguratUpgradeSensitiveBuildings[name];
    if (!buildings) {
      return;
    }
    this.game.updateCaches();
    for (const bldName of buildings) {
      const bld = this.get(bldName);
      bld.calculateEffects?.(bld, this.game);
    }
    this.game.updateCaches();
  }

  onSpaceBuildingChanged(name: string): void {
    const buildings = spaceBuildingSensitiveBuildings[name];
    if (!buildings) {
      return;
    }
    this.game.updateCaches();
    for (const bldName of buildings) {
      const bld = this.get(bldName);
      bld.calculateEffects?.(bld, this.game);
    }
    this.game.updateCaches();
  }

  setEffectsCachedExisting(): void {
    super.setEffectsCachedExisting();
    //register effect names on building stages
    for (let i = 0; i < this.buildingsData.length; i++) {
      const building = this.buildingsData[i];
      if (building.stages) {
        for (let j = 0; j < building.stages.length; j++) {
          for (const effectName in building.stages[j].effects) {
            this.effectsCachedExisting[effectName] = 0;
          }
        }
      }
    }
  }

  //deprecated, use getBuildingExt
  get(name: StagedBuildingName): RowState<StagedBuilding>;
  get(name: BuildingName): RowState<Building>;
  get(name: string): Building | undefined;
  get(name: string): Building | undefined {
    for (let i = 0; i < this.buildingsData.length; i++) {
      const bld = this.buildingsData[i];
      if (bld.name == name) {
        return bld;
      }
    }
    console.error("Could not find building data for '" + name + "'");
  }

  /**
   * Returns a class wrapper around the building metadata
   */
  getBuildingExt(
    name: StagedBuildingName,
  ): BuildingExt & { meta: RowState<StagedBuilding> };
  getBuildingExt(
    name: BuildingName,
  ): BuildingExt & { meta: RowState<Building> };
  getBuildingExt(name: string): BuildingExt | undefined;
  getBuildingExt(name: string): BuildingExt | undefined {
    let bldExt = this.metaCache[name];
    if (bldExt) {
      return bldExt;
    }
    for (let i = 0; i < this.buildingsData.length; i++) {
      const bld = this.buildingsData[i];
      if (bld.name == name) {
        bldExt = new BuildingMeta(bld);
        this.metaCache[name] = bldExt;
        return bldExt;
      }
    }
  }

  getAutoProductionRatio(): number {
    let autoProdRatio = 1;

    //	Solar Revolution
    autoProdRatio *= 1 + this.game.religion.getSolarRevolutionRatio();

    //	SW
    const steamworks = this.get("steamworks");
    const swRatio =
      steamworks.on > 0
        ? 1 +
          steamworks.effects["magnetoBoostRatio"] * this.get("steamworks").on
        : 1;
    autoProdRatio *= 1 + this.game.getEffect("magnetoRatio") * swRatio;

    // paragon (25%)
    autoProdRatio *= 1 + this.game.prestige.getParagonProductionRatio() * 0.05;

    // reactors
    autoProdRatio *= 1 + this.game.getEffect("productionRatio");

    return autoProdRatio;
    //This function must stay atm for Steel Plants
  }

  /**
   * Since there are now dynamic effects affecting price ratio, it should be calculated there
   * All direct calls to bld.price ratio should be considered deprecated
   */
  getPriceRatio(bldName: BuildingName): number {
    const accessor = this.getBuildingExt(bldName);
    return this.getPriceRatioWithAccessor(accessor);
  }

  getPriceRatioWithAccessor(accessor: BuildingExt): number {
    const ratio = accessor.get("priceRatio");
    const ratioBase = ratio - 1;

    let ratioDiff =
      this.game.getEffect(accessor.meta.name + "PriceRatio") +
      this.game.getEffect("priceRatio") +
      this.game.getEffect("mapPriceReduction");

    ratioDiff = this.game.getLimitedDR(ratioDiff, ratioBase);
    return ratio + ratioDiff;
  }

  /**
   * For fucks sake, finally we have a non-concrete dynamic price calculation algorithm
   * It only took a couple of months. TODO: potential performance impact?
   */
  getPrices(bldName: BuildingName, additionalBought?: number): ResourcePrice[] {
    const accessor = this.getBuildingExt(bldName);
    return this.getPricesWithAccessor(accessor, additionalBought);
  }

  getPricesWithAccessor(
    accessor: BuildingExt,
    additionalBought?: number,
  ): ResourcePrice[] {
    additionalBought = additionalBought || 0;
    let bldPrices: ResourcePrice[] = accessor.get("prices");
    const bldName: BuildingName = accessor.get("name");
    const bldVal: number = accessor.get("val");
    const ratio = this.getPriceRatioWithAccessor(accessor);

    let prices: ResourcePrice[] = [];

    const pricesDiscount = this.game.getLimitedDR(
      this.game.getEffect(bldName + "CostReduction"),
      1,
    );
    const priceModifier = 1 - pricesDiscount;
    const fakeBought =
      this.game.getEffect(bldName + "FakeBought") + additionalBought;

    // The most simple case of all: priceRules tag is not true and we aren't in unicornTears challenge! Allows early escape patch
    // TODO: code duplication might be solvable!
    if (
      !accessor.get("priceRules") &&
      !this.game.challenges.isActive("unicornTears")
    ) {
      for (let i = 0; i < bldPrices.length; i++) {
        const resPriceDiscount = this.game.getLimitedDR(
          this.game.getEffect(bldPrices[i].name + "CostReduction"),
          1,
        );
        const resPriceModifier = 1 - resPriceDiscount;
        const cost =
          bldPrices[i].val *
          Math.pow(ratio, bldVal + fakeBought) *
          priceModifier *
          resPriceModifier;
        prices.push({
          val: cost,
          name: bldPrices[i].name,
        });
      }
      return prices;
    }
    if (accessor.get("priceRules")) {
      if (
        bldName == "stasisPod" &&
        this.game.resPool.get("zebras").maxValue < 10
      ) {
        bldPrices = accessor.get("fewZebrasPrices");
      }
      for (let i = 0; i < bldPrices.length; i++) {
        const resPriceDiscount = this.game.getLimitedDR(
          this.game.getEffect(bldPrices[i].name + "CostReduction"),
          1,
        );
        const resPriceModifier = 1 - resPriceDiscount;
        let cost =
          bldPrices[i].val *
          Math.pow(ratio, bldVal + fakeBought) *
          priceModifier *
          resPriceModifier;
        if (bldPrices[i].multPriceRatio) {
          cost *= Math.pow(
            bldPrices[i].multPriceRatio as number,
            bldVal + fakeBought,
          );
        }
        prices.push({
          val: cost,
          name: bldPrices[i].name,
        });
      }

      if (
        this.game.challenges.isActive("blackSky") &&
        bldName == "calciner" &&
        bldVal == 0
      ) {
        for (let i = 0; i < prices.length; i++) {
          prices[i].val *= prices[i].name == "titanium" ? 0 : 11;
        }
      }
      if (
        this.game.challenges.isActive("pacifism") &&
        bldName == "steamworks" &&
        bldVal == 0
      ) {
        for (let i = 0; i < prices.length; i++) {
          if (prices[i].name == "blueprint") {
            prices[i].val =
              this.game.challenges.getChallenge("pacifism").on * 5 + 1;
          }
        }
      }

      if (
        this.game.challenges.isActive("postApocalypse") &&
        bldName == "field" &&
        this.getPollutionLevel() >= 5 &&
        bldVal >=
          Math.max(
            95 -
              this.game.time.getVSU("usedCryochambers").val -
              this.getPollutionLevel(),
            7 + (this.game.ironWill ? 8 : 0),
          )
      ) {
        const builtWithUnobtanium = Math.max(
          bldVal + this.game.time.getVSU("usedCryochambers").val - 100,
          0,
        );
        prices.push({
          val: 15 * Math.pow(ratio, builtWithUnobtanium),
          name: "unobtainium",
          isTemporary: true, //can't exploit buy manipulating pollution in postApocalypse
        });
      }
    } else {
      for (let i = 0; i < bldPrices.length; i++) {
        const resPriceDiscount = this.game.getLimitedDR(
          this.game.getEffect(bldPrices[i].name + "CostReduction"),
          1,
        );
        const resPriceModifier = 1 - resPriceDiscount;
        const cost =
          bldPrices[i].val *
          Math.pow(ratio, bldVal + fakeBought) *
          priceModifier *
          resPriceModifier;
        prices.push({
          val: cost,
          name: bldPrices[i].name,
        });
      }
    }

    // unicornTears can't really use the priceRules because it affects basically everything!
    // But this refactor limited the number of checks for other challenge modifying prices and such
    if (
      this.game.challenges.isActive("unicornTears") &&
      bldVal >
        0 /*For the purposes of Challenge compatibility, the first one will always have its price unmodified.*/
    ) {
      prices = this.applyUnicornTearsPrices(
        accessor,
        bldName,
        bldVal,
        priceModifier,
        bldPrices,
        prices,
      );
    }
    return prices;
  }

  applyUnicornTearsPrices(
    accessor: BuildingExt,
    bldName: string,
    bldVal: number,
    priceModifier: number,
    bldPrices: ResourcePrice[],
    prices: ResourcePrice[],
  ): ResourcePrice[] {
    //In the Unicorn Tears Challenge, we give each Bonfire building a price of unicorns, unicorn tears, or alicorns.
    if (
      bldName == "warehouse" &&
      accessor.get("stage") == 0 /*Affects Warehouses but not Spaceports*/
    ) {
      //I don't like having these special cases, but I want to avoid the player getting stuck.
      prices.push({
        name: "unicorns",
        val: 2 * bldVal * priceModifier, //Linear (not exponential) scaling
        isTemporary: true,
      });
    } else if (bldName == "harbor") {
      //I don't like having these special cases, but I want to avoid the player getting stuck.
      prices.push({
        name: "tears",
        val: 2 * bldVal * priceModifier, //Linear (not exponential) scaling
        isTemporary: true,
      });
    } else {
      //We use the base price of a building (not affected by policies that reduce resource prices) to calculate the weight:
      let weight = this.game.challenges
        .getChallenge("unicornTears")
        .sumPricesWeighted(bldPrices);
      if (weight > 0) {
        //We use a price ratio determined by the Unicorn Tears Challenge.
        weight *= Math.pow(
          this.game.getEffect("bonfireTearsPriceRatioChallenge"),
          bldVal - 1,
        );
      }
      if (weight > 1e9) {
        prices.push({
          name: "alicorn",
          val: (Math.log(weight) - 19.7232) * priceModifier, //With a weight of exactly 1e9, this is just a smidge over 1
          isTemporary: true,
        });
      } else if (weight > 100000) {
        prices.push({
          name: "tears",
          val: (weight / 100000) * priceModifier,
          isTemporary: true,
        });
      } else if (weight >= 100) {
        prices.push({
          name: "unicorns",
          val: (weight / 100) * priceModifier,
          isTemporary: true,
        });
      }
      //Else, if the weight is under 100, we don't add anything to the price.
    }
    return prices;
  }

  calculatePollutionEffects(): void {
    const POL_LBASE = this.getPollutionLevelBase();

    const pollutionLevel = this.getPollutionLevel();
    const pollution = this.cathPollution;
    //post apocalypse effects
    if (this.game.challenges.isActive("postApocalypse")) {
      this.game.bld.pollutionEffects["pollutionDissipationRatio"] = 0;
      if (pollutionLevel > 8) {
        this.game.bld.effectsBase["hutFakeBought"] = pollutionLevel - 8;
        this.game.bld.effectsBase["logHouseFakeBought"] = pollutionLevel - 8;
        this.game.bld.effectsBase["mansionFakeBought"] = pollutionLevel - 8;
      } else {
        this.game.bld.effectsBase["hutFakeBought"] = 0;
        this.game.bld.effectsBase["logHouseFakeBought"] = 0;
        this.game.bld.effectsBase["mansionFakeBought"] = 0;
      }
    }

    if (pollutionLevel >= 4) {
      this.pollutionEffects["catnipPollutionRatio"] =
        this.game.getLimitedDR(-0.5 - 0.1 * Math.log(pollution), 10) / 10;
      this.pollutionEffects["pollutionHappines"] = -Math.log(pollution) * 1.2;
      this.pollutionEffects["pollutionArrivalSlowdown"] =
        Math.log10(this.game.bld.cathPollution) * 1.2;
      this.pollutionEffects["solarRevolutionPollution"] = -Math.min(
        (1e-10 * (pollution - POL_LBASE * 1000)) / 9,
        1,
      ); //linear HERE AND ONLY HERE
    } else if (pollutionLevel == 3) {
      this.pollutionEffects["catnipPollutionRatio"] =
        this.game.getLimitedDR(-0.5 - 0.1 * Math.log(pollution), 10) / 10;
      this.pollutionEffects["pollutionHappines"] = -Math.log(pollution) * 1.18;
      this.pollutionEffects["pollutionArrivalSlowdown"] =
        Math.log10(this.game.bld.cathPollution) * 1.11;
      this.pollutionEffects["solarRevolutionPollution"] = 0;
    } else if (pollutionLevel == 2) {
      this.pollutionEffects["catnipPollutionRatio"] =
        this.game.getLimitedDR(-0.5 - 0.1 * Math.log(pollution), 10) / 10;
      this.pollutionEffects["pollutionHappines"] = -Math.log(pollution) * 1.08;
      this.pollutionEffects["pollutionArrivalSlowdown"] =
        pollution >= (POL_LBASE * 100) / 2
          ? 1 + 1.68e-8 * (pollution - (POL_LBASE * 100) / 2)
          : 0; //linear
      this.pollutionEffects["solarRevolutionPollution"] = 0;
    } else if (pollutionLevel == 1) {
      this.pollutionEffects["catnipPollutionRatio"] =
        -0.2 - ((pollution - POL_LBASE) * 0.05) / (POL_LBASE * 10); //linear between -0.2 : -0.25;

      this.pollutionEffects["pollutionHappines"] =
        pollution >= (POL_LBASE * 10) / 2
          ? -0.00000032 * (pollution - (POL_LBASE * 10) / 2)
          : 0; //linear
      this.pollutionEffects["pollutionArrivalSlowdown"] = 0;
      this.pollutionEffects["solarRevolutionPollution"] = 0;
    } else if (pollutionLevel == 0) {
      //0% at 50% pollution, -20% at lvl 1
      this.pollutionEffects["catnipPollutionRatio"] =
        pollution >= POL_LBASE / 2
          ? (-0.2 * (pollution - POL_LBASE / 2)) / (POL_LBASE / 2)
          : 0; //linear between 0 : -0.2 with first 50% zero
      this.pollutionEffects["pollutionHappines"] = 0;
      this.pollutionEffects["pollutionArrivalSlowdown"] = 0;
      this.pollutionEffects["solarRevolutionPollution"] = 0;
    }

    //limit negative ratios with 75%
    if (this.pollutionEffects["catnipPollutionRatio"] < -0.75) {
      this.pollutionEffects["catnipPollutionRatio"] = -0.75;
    }
  }

  update(): void {
    let rerender = false;
    for (let i = 0; i < this.buildingsData.length; i++) {
      const bld = this.buildingsData[i];
      if (!bld.unlocked) {
        if (this.isUnlocked(bld)) {
          bld.unlocked = true;
          rerender = true;
        }
      } else {
        //just in case we patched something (shit happens?)
        if (!this.isUnlockable(bld)) {
          bld.unlocked = false;
        }
      }

      if (
        bld.action &&
        (bld.on > 0 || bld.name == "biolab" || bld.name == "aiCore")
      ) {
        const amt = bld.action(bld, this.game);
        if (typeof amt != "undefined") {
          bld.lackResConvert = amt != 1 && bld.on != 0;
        }
      }
    }

    this.calculatePollutionEffects();

    if (rerender) {
      this.game.render();
    }
  }

  getEffect(effectName: string): number {
    let effect = 0;
    for (let i = 0; i < this.meta.length; i++) {
      const effectMeta = this.getMetaEffect(effectName, this.meta[i]);
      effect += effectMeta;
    }
    return effect;
  }

  isUnlocked(building: Building): boolean {
    if (!this.isUnlockable(building)) {
      return false;
    }

    let isUnlocked = true;

    const bld = new BuildingMeta(building).getMeta();
    const unlockRatio = bld.unlockRatio;

    const prices = bld.prices as ResourcePrice[];
    if (prices.length && typeof unlockRatio == "number") {
      for (let i = 0; i < prices.length; i++) {
        const price = prices[i];
        const res = this.game.resPool.get(price.name);

        if (res.value < price.val * unlockRatio) {
          // 30% required to unlock structure
          isUnlocked = false;
          break;
        }
      }
    }

    return isUnlocked;
  }

  isUnlockable(building: Building): boolean {
    return Boolean(building.defaultUnlockable || building.unlockable);
  }

  save(saveData: SaveData): void {
    saveData.buildings = this.filterMetadata(
      this.buildingsData,
      [
        "name",
        "unlocked",
        "val",
        "on",
        "stage",
        "jammed",
        "isAutomationEnabled",
      ],
      function (key, value) {
        //discard empty props
        if (key == "val" || key == "on") {
          return value === 0 ? undefined : value;
        }
        if (
          key == "unlocked" ||
          key == "jammed" /*isAutomationEnabled is true by default*/
        ) {
          return value === false ? undefined : value;
        }
        return value;
      },
    );
    if (!saveData.bldData) {
      saveData.bldData = {};
    }
    saveData.bldData.groupBuildings = this.groupBuildings;
    saveData.bldData.twoRows = this.twoRows;
    saveData.cathPollution = this.cathPollution;
  }

  load(saveData: SaveData): void {
    this.groupBuildings = saveData.bldData
      ? saveData.bldData.groupBuildings
      : false;
    this.twoRows = saveData.bldData ? saveData.bldData.twoRows : false;
    this.loadMetadata(this.buildingsData, saveData.buildings, "buildings");
    this.cathPollution = saveData.cathPollution || 0;
    this.calculatePollutionEffects();
  }

  resetState(): void {
    for (let i = 0; i < this.buildingsData.length; i++) {
      const bld = this.buildingsData[i];

      bld.unlocked = false;
      bld.unlockable = bld.defaultUnlockable || false;

      if (typeof bld.stages == "object") {
        bld.stage = 0;
        for (let j = 1; j < bld.stages.length; j++) {
          //stages[0] should always be unlocked
          bld.stages[j].stageUnlocked = false;
        }
      }

      if (bld.jammed != undefined) {
        bld.jammed = false;
      }

      this.resetStateStackable(bld);
    }

    this.cathPollution = 0;
    this.cathPollutionPerTick = 0;
  }

  //pollution functions:
  getCleanEnergy(): number {
    const solarFarm = this.getBuildingExt("pasture").meta;
    const hydroPlant = this.getBuildingExt("aqueduct").meta;
    const reactor = this.getBuildingExt("reactor").meta;
    const sattelite = this.game.space.getBuilding("sattelite");
    let cleanEnergyProduced =
      solarFarm.stage == 1 && solarFarm.stages[1].effects
        ? solarFarm.stages[1].effects["energyProduction"] * solarFarm.on
        : 0;
    cleanEnergyProduced +=
      hydroPlant.stage == 1 && hydroPlant.stages[1].effects
        ? hydroPlant.stages[1].effects["energyProduction"] * hydroPlant.on
        : 0;
    cleanEnergyProduced +=
      (reactor.effects["energyProduction"] * reactor.on) / 2;
    cleanEnergyProduced += sattelite.effects["energyProduction"] * sattelite.on;
    return cleanEnergyProduced;
  }

  getPollutingEnergy(): number {
    const magneto = this.getBuildingExt("magneto").meta;
    const steamworks = this.getBuildingExt("steamworks").meta;
    const polutinEnergy =
      magneto.effects["energyProduction"] * magneto.on +
      steamworks.effects["energyProduction"] * steamworks.on;
    return polutinEnergy;
  }

  getCleanEnergyProdRatio(): number {
    if (!(this.getCleanEnergy() + this.getPollutingEnergy())) {
      return 0;
    }
    return (
      this.getCleanEnergy() /
      (this.getCleanEnergy() + this.getPollutingEnergy())
    );
  }

  getPollutionRatio(): number {
    return 1 - this.getCleanEnergyProdRatio() / 2;
  }

  getPollutionLevelBase(): number {
    return 10000000;
  }

  getPollutionLevel(cathPollution?: number): number {
    if (cathPollution == undefined) {
      cathPollution = this.cathPollution;
    }
    if (cathPollution <= 0) {
      return 0;
    }
    return Math.max(
      Math.floor(
        Math.log10((cathPollution * 10) / this.getPollutionLevelBase()),
      ),
      0,
    );
  }

  getDetailedPollutionInfo(): string {
    let html = "";

    const currentCathPollution = this.game.bld.cathPollution;
    const currenCathPerTickPollution = this.game.bld.cathPollutionPerTick;

    html =
      "Pollution is " +
      Math.floor(currentCathPollution) +
      " (" +
      this.game.getDisplayValueExt(currentCathPollution) +
      ") " +
      "<br>Polution per tick is " +
      Math.floor(currenCathPerTickPollution);

    const pollutionLevel = this.game.bld.getPollutionLevel();
    html += "<br>Pollution level is " + pollutionLevel;

    if (pollutionLevel >= 0) {
      html += "<br>Pollution future effects might be at this pollution level:";
      html += "<br>— Less catnip production";
      if (pollutionLevel >= 1) {
        html +=
          "<br>— Less kitten happines: " +
          this.game.bld.pollutionEffects["pollutionHappines"] +
          "%";
      }
      if (pollutionLevel >= 2) {
        html +=
          "<br>— Kittens arrive " +
          this.game.bld.pollutionEffects["pollutionArrivalSlowdown"] +
          " times slower.";
      }
      if (pollutionLevel > 4) {
        html += "<br>— SR effect doesn't apply to wood and catnip";
      } else if (pollutionLevel >= 3) {
        html += "<br>— Less SR effect on wood and catnip";
      }
    }
    if (currenCathPerTickPollution < 0 && currentCathPollution) {
      const toZero =
        -currentCathPollution /
        currenCathPerTickPollution /
        this.game.calendar.ticksPerDay;
      html += "<br> To zero " + this.game.toDisplaySeconds(toZero.toFixed());
    } else if (currenCathPerTickPollution > 0) {
      const toNextLevel =
        (Math.pow(10, 1 + pollutionLevel) *
          this.game.bld.getPollutionLevelBase() -
          currentCathPollution) /
        currenCathPerTickPollution /
        this.game.calendar.ticksPerDay;
      html +=
        "<br> To next level " +
        this.game.toDisplaySeconds(toNextLevel.toFixed());
    }

    return html;
  }

  //============ dev =============
  devAddStorage(): void {
    this.get("warehouse").val += 10;
    this.get("warehouse").on += 10;
    this.get("barn").val += 10;
    this.get("barn").on += 10;
    this.get("harbor").val += 10;
    this.get("harbor").on += 10;
  }

  gatherCatnip(): void {
    this.game.resPool.get("catnip").value++;
  }

  refineCatnip(): void {
    const craftRatio = this.game.getResCraftRatio("wood");
    const actualAmtGained = this.game.resPool.addResEvent(
      "wood",
      1 + craftRatio,
    );

    //Add an undo event:
    const isEnriched = this.game.workshop.get("advancedRefinement").researched;
    const undo = this.game.registerUndoChange();
    undo.addEvent(
      this.game.workshop.id,
      {
        //This is a crafting event, so its undo should be with the crafting manager
        metaId: "wood",
        resGainedAmt: actualAmtGained,
        resSpent: [{ name: "catnip", val: isEnriched ? 50 : 100 }],
      },
      $I("ui.undo.workshop.craft", [
        this.game.getDisplayValueExt(actualAmtGained),
        this.game.resPool.get("wood").title,
      ]),
    );
  }

  getUndissipatedPollutionPerTick(): number {
    return (
      this.game.getEffect("cathPollutionPerTickProd") *
        this.getPollutionRatio() *
        (1 + this.game.getEffect("cathPollutionRatio")) +
      this.game.getEffect("cathPollutionPerTickCon")
    );
  }

  cacheCathPollutionPerTick(): void {
    //Avoid NaN errors if cathPollution is infinite by setting dissipation to 0
    const dissipation = isFinite(this.cathPollution)
      ? this.cathPollution * this.pollutionEffects["pollutionDissipationRatio"]
      : 0;
    this.cathPollutionPerTick =
      this.getUndissipatedPollutionPerTick() - dissipation;
  }

  getEquilibriumPollution(): number {
    //returns pollution value at which pollutionDissipationRatio will make pollutionPerTick equal to 0, or -1 if such value doesn't exits
    if (this.pollutionEffects["pollutionDissipationRatio"]) {
      return (
        this.getUndissipatedPollutionPerTick() /
        this.pollutionEffects["pollutionDissipationRatio"]
      );
    } else if (this.cathPollutionPerTick < 0) {
      return 0;
    } else if (this.cathPollutionPerTick == 0) {
      return this.cathPollution;
    } else if (this.cathPollutionPerTick > 0) {
      return Number.POSITIVE_INFINITY;
    } else {
      console.log("No equilibrium found");
      return -1;
    }
  }

  setEquilibriumPollution(): void {
    const equilibriumPollution = this.getEquilibriumPollution();
    if (equilibriumPollution != -1) {
      this.cathPollution = equilibriumPollution;
    }
  }

  cathPollutionFastForward(ticks: number, simplified?: boolean): void {
    if (simplified || !this.pollutionEffects["pollutionDissipationRatio"]) {
      this.cathPollution += this.cathPollutionPerTick * ticks;
    } else {
      /*t = time in ticks, p = pollution, UPPT — undissipated pollution per tick, pdr — pollution dissipation ratio
			solved differential equation:
				p(t = 0) = this.cathPollution
				d(p)/dt = UPPT + pdr * p
			*/
      const pdr = -this.pollutionEffects["pollutionDissipationRatio"];
      const expon = Math.exp(pdr * ticks);
      const uppt = this.getUndissipatedPollutionPerTick();
      this.cathPollution = Math.max(
        ((this.cathPollution * pdr + uppt) * expon - uppt) / pdr,
        0,
      );
    }
  }

  gflopsFastForward(ticks: number): void {
    const game = this.game;
    const aiCore = this.get("aiCore");
    const gflopsProduced =
      aiCore.effects["gflopsPerTickBase"] * aiCore.on * ticks;
    game.resPool.get("gflops").value += gflopsProduced;
  }

  fastforward(daysOffset: number): void {
    const game = this.game;

    this.cacheCathPollutionPerTick();
    this.cathPollutionFastForward(daysOffset * game.calendar.ticksPerDay);

    if (game.opts.enableRedshiftGflops) {
      this.gflopsFastForward(daysOffset * game.calendar.ticksPerDay);
    }

    const steamworks = this.get("steamworks");
    if (
      steamworks.on < 1 ||
      !game.workshop.get("factoryAutomation").researched
    ) {
      return;
    }

    if (steamworks.isAutomationEnabled == null) {
      steamworks.isAutomationEnabled = true;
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
      baseAutomationRate * (steamworks.on + 1),
      0.9,
    );

    const automationDelay =
      (this.game.calendar.daysPerSeason * this.game.calendar.seasonsPerYear) /
      (this.game.workshop.get("advancedAutomation").researched ? 2 : 1);
    const numberOfAutomations = Math.floor(daysOffset / automationDelay);

    function newCrafter(
      consumedResource: GameResource,
      craftedResourceName: CraftName,
      isAllowed: boolean | undefined,
    ) {
      let consumableQuantity = consumedResource.value;
      const consumableQuantityThreshold =
        consumedResource.maxValue * (1 - baseAutomationRate);
      const price = game.workshop.getCraft(craftedResourceName).prices[0].val;

      let numberOfCrafts = 0;
      let numberOfCraftsForCurrentAutomation = 0;
      let remainingAutomations = numberOfAutomations;
      while (
        isAllowed &&
        remainingAutomations-- > 0 &&
        consumableQuantity >= consumableQuantityThreshold &&
        (numberOfCraftsForCurrentAutomation = Math.floor(
          (Math.min(consumableQuantity, consumedResource.maxValue) *
            automationRate) /
            price,
        )) > 0
      ) {
        numberOfCrafts += numberOfCraftsForCurrentAutomation;
        consumableQuantity -= numberOfCraftsForCurrentAutomation * price;
      }

      return {
        numberOfCrafts: numberOfCrafts,
        craft: function () {
          if (this.numberOfCrafts > 0) {
            game.workshop.craft(craftedResourceName, this.numberOfCrafts);
          }
        },
      };
    }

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
    steamworks.jammed = true;

    if (!steamworks.isAutomationEnabled) {
      return;
    }

    plateCrafter.craft();
    slabCrafter.craft();
    beamCrafter.craft();
  }

  undo(data: { action: string; metaId: BuildingName; val: number }): void {
    const metaId = data.metaId,
      amt = data.val;

    const bldMetaRaw = this.get(metaId);
    let bld = new BuildingMeta(bldMetaRaw).getMeta();

    //This is probably the most up-to-date and problemless way to manage building models due to the layers and layers
    //and layes	of legacy abstractions. I am not happy with it, but c'est la vie.
    if (data.action == "build") {
      const props = {
        key: bld.name,
        building: bld.name,
        controller:
          typeof bld.stages == "object"
            ? new StagingBldBtnController(this.game)
            : new BuildingBtnModernController(this.game),
      };
      const model = props.controller.fetchModel(props);
      model.refundPercentage = 1.0; //full refund for undo

      //Whoever came with reverse amt notation was probably high. (Was it me?)
      props.controller.sellInternal(
        model,
        (model.metadata.val as number) - amt,
        false /*requireSellLink*/,
      );
    } else if (data.action == "sell") {
      //I spent too long trying to understand why Bloodrizer did it the way she did.
      //The meat of the function requires 2 things: the controller & the model.
      const props = {
        //We need these props for later when we get the model.
        key: bld.name,
        building: bld.name,
        //Be sure to get the proper type of controller for the building we're working with
        controller:
          typeof bld.stages == "object"
            ? new StagingBldBtnController(this.game)
            : new BuildingBtnModernController(this.game),
      };
      const model = props.controller.fetchModel(props); //We need the model to actually change the data of the building

      //The meat of the function: un-sell the buildings.
      //Since buildings are sold for a 50% refund, we need to un-refund everything
      for (let i = 0; i < amt; i += 1) {
        props.controller.incrementValue(model);
        props.controller.payPriceForUndoRefund(model);
      }
      this.game.render();
    } else if (data.action == "deltagrade") {
      //Generic term for upgrading/downgrading
      bldMetaRaw.stage = Math.max(0, (bldMetaRaw.stage as number) - amt);
      this.game.time.queue.onDeltagrade(bld.name);

      //Update because it changed when we changed stages
      bld = new BuildingMeta(bldMetaRaw).getMeta();
    }

    this.game.upgrade({ buildings: [bld.name] });
    publish("buildings/buildingChanged", bld.name);
    this.game.render();
  }
}

registerClass("classes.managers.BuildingsManager", BuildingsManager);
