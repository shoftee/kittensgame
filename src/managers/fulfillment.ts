import PolicyData from "../data/policy-data";
import BuildingData from "../data/building-data";
import { EmbassyData } from "../data/embassy-data";

export type FulfillmentResourceName =
  ResourceName | "chronoheat" | "furnaceHeat";

export interface FulfillmentPrice {
  name: FulfillmentResourceName;
  val: number;
  baseVal?: number;
}

export type FulfillmentSupply = (name: FulfillmentResourceName) => {
  value: number;
  maxValue: number;
};

export interface PriceFulfillmentLine {
  name: FulfillmentResourceName;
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
  almostLimited: boolean;
}

interface StackableRow {
  name: string;
  val?: number;
  priceRatio?: number;
  priceRules?: boolean;
  prices?: PriceSource[];
}

export class FulfillmentManager {
  private readonly state = new Map<FulfillmentKey, PriceFulfillment>();

  constructor(private readonly game: GamePage) {}

  private readonly defaultSupply: FulfillmentSupply = (name) => {
    if (name === "chronoheat") {
      return {
        value: this.game.time.heat,
        maxValue: this.game.getEffect("heatMax"),
      };
    }
    if (name === "furnaceHeat") {
      return {
        value: this.game.time.getCFU("blastFurnace").heat as number,
        maxValue: 0,
      };
    }
    const res = this.game.resPool.get(name);
    return { value: res.value, maxValue: res.maxValue };
  };

  get(key: FulfillmentKey): PriceFulfillment | undefined {
    return this.state.get(key);
  }

  isStorageLimited(key: FulfillmentKey | null): boolean {
    return key ? (this.get(key)?.storageLimited ?? false) : false;
  }

  affordableAt(key: FulfillmentKey, amt: number): boolean {
    const fulfillment = this.get(key);
    if (!fulfillment) {
      return false;
    }
    return fulfillment.lines.every(
      (line) => this.defaultSupply(line.name).value >= line.val * amt,
    );
  }

  maxAffordable(key: CraftFulfillmentKey): number {
    const fulfillment = this.get(key);
    if (!fulfillment || !fulfillment.lines.length) {
      return 0;
    }
    return Math.min(
      ...fulfillment.lines.map((line) =>
        Math.floor(this.defaultSupply(line.name).value / line.val),
      ),
    );
  }

  getAffordableAmount(cost: ResourceConversionCost): number {
    const spendRes = this.game.resPool.get(cost.spendResName);
    const gainRes = this.game.resPool.get(cost.gainResName);
    let amtWeCanAfford = Math.floor((spendRes?.value ?? 0) / cost.spendResVal);

    if (gainRes?.maxValue && amtWeCanAfford > 1) {
      // Perform this check only if we can afford 2 or more
      const amtToReachCap = Math.ceil(
        (gainRes.maxValue - gainRes.value) / cost.gainPerBatch,
      );
      amtWeCanAfford = Math.min(amtWeCanAfford, amtToReachCap);
      // But don't go below 1 so we always give the player the option to sacrifice 1
      amtWeCanAfford = Math.max(1, amtWeCanAfford);
    }
    return amtWeCanAfford;
  }

  computePriceFulfillment(
    prices: FulfillmentPrice[] | null | undefined,
    amt = 1,
    supply?: FulfillmentSupply,
  ): PriceFulfillment {
    const list = prices ?? [];
    const lines: PriceFulfillmentLine[] = [];
    const engineersConsumed = this.game.workshop.getConsumptionEngineers();
    const supplyOf = supply ?? this.defaultSupply;

    for (const price of list) {
      const res = supplyOf(price.name);
      const val = price.val * amt;
      const enough = res.value >= val;

      const eta =
        !enough && price.name !== "chronoheat" && price.name !== "furnaceHeat"
          ? this.calculateEta(price.name, val, res.value, engineersConsumed)
          : 0;

      lines.push({
        name: price.name,
        val,
        have: res.value,
        shortfall: enough ? 0 : val - res.value,
        enough,
        infinite: val === Infinity,
        valOverCap: Boolean(res.maxValue && val > res.maxValue),
        baseValOverCap: Boolean(
          res.maxValue && (price.baseVal ?? 0) > res.maxValue,
        ),
        eta,
      });
    }

    return {
      lines,
      affordable: lines.every((line) => line.enough),
      storageLimited: lines.some(
        (line) => line.infinite || (line.valOverCap && !line.enough),
      ),
      almostLimited: false,
    };
  }

  private calculateEta(
    name: ResourceName,
    val: number,
    have: number,
    engineersConsumed: Record<string, number>,
  ): number {
    const engineersProduced = this.game.workshop.getEffectEngineer(name, true);
    const deltaPerTick =
      this.game.getResourcePerTick(name, true) +
      (engineersConsumed[name] || 0) +
      engineersProduced;
    if (deltaPerTick <= 0) {
      return 0;
    }

    const eta = (val - have) / deltaPerTick;
    if (!engineersProduced) {
      return eta;
    }

    const countdown = 1 / this.game.workshop.getEffectEngineer(name, false);
    return Math.ceil(eta / countdown) * countdown;
  }

  isAffordable(
    prices: FulfillmentPrice[],
    amt = 1,
    supply?: FulfillmentSupply,
  ): boolean {
    const supplyOf = supply ?? this.defaultSupply;
    return prices.every(
      (price) => supplyOf(price.name).value >= price.val * amt,
    );
  }

  maxAffordableFor(
    prices: FulfillmentPrice[],
    supply?: FulfillmentSupply,
  ): number {
    if (!prices.length) {
      return 0;
    }
    const supplyOf = supply ?? this.defaultSupply;
    return Math.min(
      ...prices.map((price) =>
        Math.floor(supplyOf(price.name).value / price.val),
      ),
    );
  }

  update(): void {
    const game = this.game;

    const housing = new Set(
      BuildingData.getGroups(game).find((group) => group.name == "population")
        ?.buildings ?? [],
    );
    const authocracyResearched = game.science.policies.some(
      (policy) => policy.name == "authocracy" && policy.researched,
    );

    for (const building of game.bld.buildingsData) {
      const accessor = game.bld.getBuildingExt(building.name);
      const prices = game.bld.getPricesWithAccessor(accessor);
      const almostLimited =
        authocracyResearched &&
        housing.has(building.name) &&
        !game.resPool.isStorageLimited(prices) &&
        game.resPool.isStorageLimited(
          game.bld.getPricesWithAccessor(accessor, 1),
        );
      this.store(`bld:${building.name}`, prices, almostLimited);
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

    for (const upgrade of game.workshop.upgrades) {
      const prices = (upgrade.prices ?? []).map((price) => ({ ...price }));
      if (game.challenges.isActive("unicornTears")) {
        const multiplier = game.getEffect("workshopTearsPricesChallenge");
        if (multiplier > 0) {
          const weight = game.challenges
            .getChallenge("unicornTears")
            .sumPricesWeighted(prices);
          if (weight < 1e6) {
            if (weight > 0) {
              prices.push({
                name: "unicorns",
                val: Math.ceil(Math.pow(weight, 2 / 3) * multiplier),
              });
            }
          } else if (weight < 1e8) {
            prices.push({
              name: "tears",
              val: Math.ceil(((weight - 990000) / 1000) * multiplier),
            });
          } else {
            prices.push({
              name: "tears",
              val: Math.ceil((Math.log10(weight) - 7) * 100000 * multiplier),
            });
          }
        }
      }
      this.store(
        `upg:${upgrade.name}`,
        game.village.getEffectLeader("scientist", prices),
      );
    }
    this.storeRows("zebra", game.workshop.zebraUpgrades);

    for (const craft of game.workshop.crafts) {
      this.store(`craft:${craft.name}`, game.workshop.getCraftPrice(craft));
    }

    for (const upgrade of game.religion.religionUpgrades) {
      const prices = this.stackablePrices(upgrade);
      for (const price of prices) {
        if (price.name == "faith" || price.name == "gold") {
          price.val *= 1 + game.getEffect("religionUpgradesDiscount");
        }
      }
      this.store(
        `ru:${upgrade.name}`,
        game.village.getEffectLeader("wise", prices),
      );
    }

    for (const upgrade of game.religion.zigguratUpgrades) {
      const ivoryRatio = Math.max(
        (upgrade.priceRatio || 1) + game.getEffect("zigguratIvoryPriceRatio"),
        1,
      );
      this.store(
        `zu:${upgrade.name}`,
        this.stackablePrices(upgrade, (name, ratio) =>
          name == "ivory" ? ivoryRatio : ratio,
        ),
      );
    }

    for (const upgrade of game.religion.transcendenceUpgrades) {
      this.store(`tu:${upgrade.name}`, this.stackablePrices(upgrade));
    }

    for (const pact of game.religion.pactsManager.pacts) {
      const prices = this.stackablePrices(pact);
      const upfront = game.getEffect("pactNecrocornUpfrontCost");
      if (!pact.special && upfront > 0) {
        prices.push({ name: "necrocorn", val: upfront });
      }
      this.store(`pact:${pact.name}`, prices);
    }

    for (const program of game.space.programs) {
      const prices = (program.prices ?? []).map((price) => ({ ...price }));
      for (const price of prices) {
        if (price.name == "oil") {
          price.val *=
            1 - game.getLimitedDR(game.getEffect("oilReductionRatio"), 0.75);
        }
        if (price.name == "manpower") {
          price.val *=
            1 -
            game.getLimitedDR(game.getEffect("catpowerReductionRatio"), 0.75);
        }
      }
      if (
        game.challenges.isActive("blackSky") &&
        program.name == "orbitalLaunch"
      ) {
        for (const price of prices) {
          price.val *= price.name == "starchart" ? 0 : 11;
        }
      }
      this.store(`program:${program.name}`, prices);
    }

    for (const planet of game.space.planets) {
      for (const building of planet.buildings ?? []) {
        if (!building.prices) {
          continue;
        }
        const prices = this.stackablePrices(building, (name) =>
          name == "oil" ? 1.05 : building.priceRatio || 1.15,
        );
        const reduction = game.getLimitedDR(
          game.getEffect("oilReductionRatio"),
          0.75,
        );
        for (const price of prices) {
          if (price.name == "oil") {
            price.val *= 1 - reduction;
          }
        }
        this.store(`spaceBld:${building.name}`, prices);
      }
    }

    for (const upgrade of game.time.chronoforgeUpgrades) {
      this.store(`cfu:${upgrade.name}`, this.stackablePrices(upgrade));
    }

    for (const upgrade of game.time.voidspaceUpgrades) {
      const prices = this.stackablePrices(upgrade);
      if (upgrade.name == "cryochambers") {
        const burnRatio = game.getLimitedDR(
          0.01 * game.prestige.getBurnedParagonRatio(),
          1,
        );
        for (const price of prices) {
          if (price.name == "karma") {
            price.val -= price.val * burnRatio;
          }
        }
      }
      this.store(`vsu:${upgrade.name}`, prices);
    }

    for (const race of game.diplomacy.races) {
      if (race.embassyPrices) {
        this.store(`embassy:${race.name}`, EmbassyData.getPrices(race, game));
      }
    }

    this.store("action:upgradeHQ", [
      {
        name: "manpower",
        val: 250 * Math.pow(1.25, game.village.map.hqLevel),
      },
    ]);
    this.store("action:refineTears", [{ name: "tears", val: 10000 }]);
    this.store("action:sendExplorers", [{ name: "manpower", val: 1000 }]);
    this.store("action:payDebt", [
      {
        name: "necrocorn",
        val: game.religion.pactsManager.getDebtPaymentPrice(),
      },
    ]);
    this.store("action:fixCryochambers", [
      ...(game.time.getVSU("usedCryochambers").fixPrices as ResourcePrice[]),
    ]);
  }

  private stackablePrices(
    row: StackableRow,
    lineRatioFor?: (name: ResourceName, ratio: number) => number,
  ): ResourcePrice[] {
    const ratio = row.priceRatio || 1;
    const priceModifier =
      1 -
      this.game.getLimitedDR(
        this.game.getEffect(row.name + "CostReduction"),
        1,
      );
    const prices: ResourcePrice[] = [];

    for (const price of row.prices ?? []) {
      const resPriceModifier =
        1 -
        this.game.getLimitedDR(
          this.game.getEffect(price.name + "CostReduction"),
          1,
        );
      const lineRatio = lineRatioFor
        ? lineRatioFor(price.name, ratio)
        : row.priceRules
          ? price.priceRatio || ratio
          : ratio;

      prices.push({
        name: price.name,
        val:
          price.val *
          Math.pow(lineRatio, row.val ?? 0) *
          resPriceModifier *
          priceModifier,
      });
    }

    return prices;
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

  private store(
    key: FulfillmentKey,
    prices: PriceSource[],
    almostLimited = false,
  ): void {
    if (prices && prices.length) {
      const fulfillment = this.computePriceFulfillment(prices);
      fulfillment.almostLimited = almostLimited;
      this.state.set(key, fulfillment);
    }
  }
}

declare global {
  interface GamePage {
    fulfillment: FulfillmentManager;
  }
}

registerClass("com.nuclearunicorn.game.FulfillmentManager", FulfillmentManager);
