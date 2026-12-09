import { clone } from "../clone";

export class EmbassyData {
  static getPrices(race: Race, game: GamePage): ResourcePrice[] {
    const prices = clone(race.embassyPrices as ResourcePrice[]);
    const priceCoeficient = 1 - game.getEffect("embassyCostReduction");
    for (let i = 0; i < prices.length; i++) {
      prices[i].val *=
        priceCoeficient *
        Math.pow(1.15, race.embassyLevel + game.getEffect("embassyFakeBought"));
    }
    return prices;
  }
}

export default EmbassyData;
