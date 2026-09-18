import * as React from "react";

import ButtonModernHelper from "./button-modern-helper";

interface EmbassyChanceLine {
  title: string;
  chance: number;
  originalChance?: number;
  multi?: number;
}

class EmbassyButtonHelper {
  // This is a modified version of ButtonModernHelper.getTooltipHTML.
  static getTooltipHTML(
    controller: com.nuclearunicorn.game.ui.ButtonController,
    model: ButtonTooltipModel<EmbassyTooltipOptions>,
  ): React.ReactElement {
    if (model.options.recalculateCheapestRace) {
      // Used for "cheapest embassy" queue option
      const diplomacyManager = controller.game.diplomacy;
      model.options.race = diplomacyManager.get(
        diplomacyManager.getCheapestEmbassy(),
      )!;
      model.options.prices = model.options.race.embassyPrices;
    }
    const options = model.options;
    // Some aspects of the metadata may have changed, so fetch the latest version of the model:
    const freshModel: ButtonTooltipModel = controller.fetchModel(options);
    controller.fetchExtendedModel(freshModel);

    const prices = freshModel.priceModels;
    const effects = freshModel.effectModels;
    const flavor = freshModel.flavor;
    const hasDetails =
      prices || effects || (flavor && flavor != "") ? true : false;

    // Remove the ability to display some properties because embassies don't have those.  You can add them back in if needed.
    // Automation is removed.
    // Cath pollution is removed.
    // "Almost limited" is removed.

    return (
      <div className="tooltip-inner">
        {freshModel.tooltipName ? (
          <div
            className="tooltip-divider"
            dangerouslySetInnerHTML={{ __html: freshModel.name }}
          />
        ) : null}
        <div
          className="desc"
          style={
            hasDetails ? { paddingBottom: "8px" } : { paddingBottom: "4px" }
          }
          dangerouslySetInnerHTML={{ __html: freshModel.description }}
        />
        {hasDetails ? (
          <React.Fragment>
            {prices && prices.length
              ? ButtonModernHelper.renderPrices(prices)
              : null}
            {controller.game.stats.getStatCurrent("totalTrades").val >=
            TOTAL_TRADES_TO_SEE_CHANCES ? (
              <React.Fragment>
                {effects ? ButtonModernHelper.renderEffects(effects) : null}
                {EmbassyButtonHelper.renderResourceChances(
                  controller.game,
                  options.race,
                )}
              </React.Fragment>
            ) : null}
            {flavor && flavor != "" ? (
              <div
                className="flavor"
                style={{
                  paddingTop: "20px",
                  fontSize: "12px",
                  fontStyle: "italic",
                }}
                dangerouslySetInnerHTML={{ __html: flavor }}
              />
            ) : null}
          </React.Fragment>
        ) : null}
      </div>
    );
  }

  // Create a section in the embassy tooltip that displays the chance to get resources.
  // But we only show resources that are actually affected by embassies.  We also only show unlocked resources.
  static renderResourceChances(game: GamePage, race: Race): React.ReactNode {
    // Build a list of each resource whose chance depends on embassies:
    const chancesToDisplay: EmbassyChanceLine[] = [];
    const ambassadorBonus = game.diplomacy.getAmbassadorEffect(
      "tradeNormalResChance",
    );
    for (const sellOptions of race.sells) {
      // Example: {name: "slab", value: 5, chance: 0.75, width: 0.15, minLevel: 5}
      const sellResource = game.resPool.get(sellOptions.name); // Actual resources object.
      if (!sellResource.unlocked) {
        continue; // Don't display a resource that's not unlocked yet.
      }
      if (sellOptions.chance + ambassadorBonus >= 1 && !game.devMode) {
        continue; // Chance is fixed at 100%, therefore not based on embassies, so don't display.
        // Override: In dev mode, we display it anyways.
      }
      // Cap at 100%
      const sellChance = Math.min(
        game.diplomacy.getResourceTradeChance(sellOptions, race),
        1,
      );
      if (sellChance == 0) {
        continue; // Don't display a resource that we can't get from them.
      }
      chancesToDisplay.push({
        title: sellResource.title,
        chance: sellChance,
        originalChance: sellOptions.chance,
      });
    }
    // Don't forget to include spice, which is special:
    const spiceResource = game.resPool.get("spice");
    const spiceChance = game.diplomacy.getSpiceTradeChance(race);
    if (spiceResource.unlocked && spiceChance > 0) {
      // Past 100% chance, additional embassies increase spice amount.
      const spiceMulti = spiceChance > 1 ? spiceChance : undefined;
      const clampedSpiceChance = Math.min(spiceChance, 1); // Cap at 100%
      chancesToDisplay.push({
        title: spiceResource.title,
        chance: clampedSpiceChance,
        multi: spiceMulti,
      });
    }

    // Don't mention blueprints or titanium because neither of those are affected by embassies.

    if (chancesToDisplay.length < 1) {
      return null; // Skip modifying the tooltip if there's nothing to show.
    }
    // Else, update the tooltip to show what embassies affect.
    return (
      <React.Fragment>
        <div
          className="tooltip-divider resEffectsTxt"
          style={{
            textAlign: "center",
            clear: "both",
            width: "100%",
            borderBottom: "1px solid gray",
            paddingBottom: "4px",
            marginBottom: "8px",
          }}
        >
          {$I("trade.embassy.chance")}:
        </div>
        {chancesToDisplay.map((chanceLine, i) => (
          <div
            className="effectName"
            key={i}
            dangerouslySetInnerHTML={{
              __html: game.devMode
                ? EmbassyButtonHelper.getDevChanceLineHtml(
                    game,
                    chanceLine,
                    ambassadorBonus,
                  )
                : chanceLine.title +
                  ": " +
                  (100 * chanceLine.chance).toFixed(1) +
                  "%" +
                  (chanceLine.multi
                    ? ", ×" + game.getDisplayValueExt(chanceLine.multi)
                    : ""),
            }}
          />
        ))}
      </React.Fragment>
    );
  }

  // Dev-mode breakdown of one chance line, showing the calculation in detail.
  static getDevChanceLineHtml(
    game: GamePage,
    chanceLine: EmbassyChanceLine,
    ambassadorBonus: number,
  ): string {
    if (chanceLine.title === "spice") {
      return (
        "<strong>" +
        chanceLine.title +
        "</strong>: " +
        (100 * 0.35).toFixed(1) +
        "% original + " +
        (100 * game.diplomacy.getAmbassadorEffect("tradeSpiceChance")).toFixed(
          1,
        ) +
        "% from ambassadors yields " +
        (
          100 *
          (0.35 + game.diplomacy.getAmbassadorEffect("tradeSpiceChance"))
        ).toFixed(1) +
        "% pre-embassies, boosted to a final value of <strong>" +
        (100 * chanceLine.chance).toFixed(1) +
        "%</strong> by embassies.  The multiplier is <strong>×" +
        game.getDisplayValueExt(chanceLine.multi || 1) +
        "</strong>."
      );
    }
    const originalChance = chanceLine.originalChance!;
    return (
      "<strong>" +
      chanceLine.title +
      "</strong>: " +
      (100 * originalChance).toFixed(1) +
      "% original + " +
      (100 * ambassadorBonus).toFixed(1) +
      "% from ambassadors yields " +
      (100 * (originalChance + ambassadorBonus)).toFixed(1) +
      "% pre-embassies, boosted to a final value of <strong>" +
      (100 * chanceLine.chance).toFixed(1) +
      "%</strong> by embassies.  The cap is " +
      (
        100 *
        (originalChance + ambassadorBonus) *
        (1.75 + game.diplomacy.getAmbassadorEffect("embassyEffectCap"))
      ).toFixed(1) +
      "%."
    );
  }
}

const TOTAL_TRADES_TO_SEE_CHANCES = 50;

window.EmbassyButtonHelper = EmbassyButtonHelper;

export default EmbassyButtonHelper;
