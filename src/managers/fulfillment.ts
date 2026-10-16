import PolicyData from "../data/policy-data";
import { EmbassyData } from "../data/embassy-data";

export interface PriceFulfillmentLine {
  name: ResourceName;
  val: number;
  have: number;
  shortfall: number;
  enough: boolean;
  infinite: boolean;
  valOverCap: boolean;
  baseValOverCap: boolean;
  eta: number;
}

export interface PriceFulfillment {
  lines: PriceFulfillmentLine[];
  affordable: boolean;
  storageLimited: boolean;
}

interface RecipeNameByType {
  bld: BuildingName;
  tech: TechId;
  policy: PolicyId;
  upg: WorkshopUpgradeName;
  zebra: ZebraUpgradeName;
  craft: CraftName;
  ru: ReligionUpgradeName;
  zu: ZigguratUpgradeName;
  tu: TranscendenceUpgradeName;
  pact: PactName;
  program: SpaceUpgradeName;
  spaceBld: SpaceBuildingName;
  cfu: ChronoforgeUpgradeName;
  vsu: VoidSpaceUpgradeName;
  embassy: DiplomacyRaceId;
}

export type FulfillmentRecipeType = keyof RecipeNameByType;

export type FulfillmentKey = {
  [T in FulfillmentRecipeType]: `${T}:${RecipeNameByType[T]}`;
}[FulfillmentRecipeType];

export class FulfillmentManager {
  private readonly state = new Map<FulfillmentKey, PriceFulfillment>();

  constructor(private readonly game: GamePage) {}

  get(key: FulfillmentKey): PriceFulfillment | undefined {
    return this.state.get(key);
  }

  computePriceFulfillment(
    prices: PriceSource[] | null | undefined,
    amt = 1,
  ): PriceFulfillment {
    const list = prices ?? [];
    const lines: PriceFulfillmentLine[] = [];

    for (const price of list) {
      const res = this.game.resPool.get(price.name);
      const val = price.val * amt;
      const enough = res.value >= val;

      let eta = 0;
      if (!enough) {
        const resPerTick = this.game.getResourcePerTick(res.name, true);
        if (resPerTick > 0) {
          eta =
            (val - res.value) / (resPerTick * this.game.getTicksPerSecondUI());
        }
      }

      lines.push({
        name: price.name,
        val,
        have: res.value,
        shortfall: enough ? 0 : val - res.value,
        enough,
        infinite: val === Infinity,
        valOverCap: Boolean(res.maxValue && val > res.maxValue),
        baseValOverCap: Boolean(
          res.maxValue && (price.baseVal as number) > res.maxValue,
        ),
        eta,
      });
    }

    return {
      lines,
      affordable: lines.every((line) => line.enough),
      storageLimited: this.game.resPool.isStorageLimited(list),
    };
  }

  update(): void {
    const game = this.game;

    for (const building of game.bld.buildingsData) {
      this.store(
        `bld:${building.name}`,
        game.bld.getPricesWithAccessor(game.bld.getBuildingExt(building.name)),
      );
    }

    for (const tech of game.science.techs) {
      this.store(`tech:${tech.name}`, game.science.getPrices(tech));
    }

    const policyRatio = Math.pow(1.25, game.getEffect("policyFakeBought"));
    for (const policy of game.science.policies) {
      this.store(
        `policy:${policy.name}`,
        PolicyData.getPrices(policy.name).map((price) => ({
          name: price.name,
          val: price.val * policyRatio,
        })),
      );
    }

    this.storeRows("upg", game.workshop.upgrades);
    this.storeRows("zebra", game.workshop.zebraUpgrades);

    for (const craft of game.workshop.crafts) {
      this.store(`craft:${craft.name}`, game.workshop.getCraftPrice(craft));
    }

    this.storeRows("ru", game.religion.religionUpgrades);
    this.storeRows("zu", game.religion.zigguratUpgrades);
    this.storeRows("tu", game.religion.transcendenceUpgrades);
    this.storeRows("pact", game.religion.pactsManager.pacts);
    this.storeRows("program", game.space.programs);

    for (const planet of game.space.planets) {
      this.storeRows("spaceBld", planet.buildings ?? []);
    }

    this.storeRows("cfu", game.time.chronoforgeUpgrades);
    this.storeRows("vsu", game.time.voidspaceUpgrades);

    for (const race of game.diplomacy.races) {
      if (race.embassyPrices) {
        this.store(`embassy:${race.name}`, EmbassyData.getPrices(race, game));
      }
    }
  }

  private storeRows<T extends FulfillmentRecipeType>(
    type: T,
    rows: { name: RecipeNameByType[T]; prices?: PriceSource[] }[],
  ): void {
    for (const row of rows) {
      if (row.prices) {
        this.store(`${type}:${row.name}` as FulfillmentKey, row.prices);
      }
    }
  }

  private store(key: FulfillmentKey, prices: PriceSource[]): void {
    if (prices && prices.length) {
      this.state.set(key, this.computePriceFulfillment(prices));
    }
  }
}

declare global {
  interface GamePage {
    fulfillment: FulfillmentManager;
  }
}

registerClass("com.nuclearunicorn.game.FulfillmentManager", FulfillmentManager);
