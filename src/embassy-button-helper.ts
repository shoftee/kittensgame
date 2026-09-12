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
  ): string {
    if (model.options.recalculateCheapestRace) {
      // Used for "cheapest embassy" queue option
      const diplomacyManager = controller.game.diplomacy;
      model.options.race = diplomacyManager.get(
        diplomacyManager.getCheapestEmbassy(),
      )!;
      model.options.prices = model.options.race.embassyPrices;
    }
    // Some aspects of the metadata may have changed, so fetch the latest version of the model:
    model = controller.fetchModel(model.options);
    controller.fetchExtendedModel(model);

    const tooltip = dojo.create("div", { className: "tooltip-inner" }, null);

    if (model.tooltipName) {
      dojo.create(
        "div",
        {
          innerHTML: model.name,
          className: "tooltip-divider",
        },
        tooltip,
      );
    }

    // description
    const descDiv = dojo.create(
      "div",
      {
        innerHTML: model.description,
        className: "desc",
      },
      tooltip,
    );

    // Remove the ability to display some properties because embassies don't have those.  You can add them back in if needed.
    // Automation is removed.
    // Cath pollution is removed.
    // "Almost limited" is removed.

    const prices = model.priceModels;
    const effects = model.effectModels;
    const flavor = model.flavor;
    if (prices || effects || (flavor && flavor != "")) {
      dojo.style(descDiv, "paddingBottom", "8px");

      // prices
      if (prices && prices.length) {
        dojo.style(descDiv, "borderBottom", "1px solid gray");
        ButtonModernHelper.renderPrices(tooltip, model); //simple prices
      }

      // You must have done a bunch of trading already (with any race) before embassies show you this advanced info:
      const TOTAL_TRADES_TO_SEE_CHANCES = 50;
      if (
        controller.game.stats.getStatCurrent("totalTrades").val >=
        TOTAL_TRADES_TO_SEE_CHANCES
      ) {
        ButtonModernHelper.renderEffects(tooltip, effects);
        EmbassyButtonHelper.renderResourceChances(
          tooltip,
          controller.game,
          model.options.race,
        );
      }

      // flavor

      if (flavor && flavor != "") {
        dojo.create(
          "div",
          {
            innerHTML: flavor,
            className: "flavor",
            style: {
              paddingTop: "20px",
              fontSize: "12px",
              fontStyle: "italic",
            },
          },
          tooltip,
        );
      }
    } else {
      dojo.style(descDiv, "paddingBottom", "4px");
    }

    return tooltip.outerHTML;
  }

  // Create a section in the embassy tooltip that displays the chance to get resources.
  // But we only show resources that are actually affected by embassies.  We also only show unlocked resources.
  static renderResourceChances(
    tooltip: HTMLElement,
    game: GamePage,
    race: Race,
  ) {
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
      return; // Skip modifying the tooltip if there's nothing to show.
    }
    // Else, update the tooltip to show what embassies affect.
    dojo.create(
      "div",
      {
        innerHTML: $I("trade.embassy.chance") + ":",
        className: "tooltip-divider" + " resEffectsTxt",
        style: {
          textAlign: "center",
          clear: "both",
          width: "100%",
          borderBottom: "1px solid gray",
          paddingBottom: "4px",
          marginBottom: "8px",
        },
      },
      tooltip,
    );
    for (const chanceLine of chancesToDisplay) {
      if (game.devMode) {
        // Show really detailed info, a breakdown of the calculation, even, intended for dev use.
        if (chanceLine.title === "spice") {
          dojo.create(
            "div",
            {
              innerHTML:
                "<strong>" +
                chanceLine.title +
                "</strong>: " +
                (100 * 0.35).toFixed(1) +
                "% original + " +
                (
                  100 * game.diplomacy.getAmbassadorEffect("tradeSpiceChance")
                ).toFixed(1) +
                "% from ambassadors yields " +
                (
                  100 *
                  (0.35 +
                    game.diplomacy.getAmbassadorEffect("tradeSpiceChance"))
                ).toFixed(1) +
                "% pre-embassies, boosted to a final value of <strong>" +
                (100 * chanceLine.chance).toFixed(1) +
                "%</strong> by embassies.  The multiplier is <strong>×" +
                game.getDisplayValueExt(chanceLine.multi || 1) +
                "</strong>.",
              className: "effectName",
            },
            tooltip,
          );
        } else {
          const originalChance = chanceLine.originalChance!;
          dojo.create(
            "div",
            {
              innerHTML:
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
                  (1.75 +
                    game.diplomacy.getAmbassadorEffect("embassyEffectCap"))
                ).toFixed(1) +
                "%.",
              className: "effectName",
            },
            tooltip,
          );
        }
      } else {
        // Show normal info to the player
        dojo.create(
          "div",
          {
            innerHTML:
              chanceLine.title +
              ": " +
              (100 * chanceLine.chance).toFixed(1) +
              "%" +
              (chanceLine.multi
                ? ", ×" + game.getDisplayValueExt(chanceLine.multi)
                : ""),
            className: "effectName",
          },
          tooltip,
        );
      }
    }
  }
}

window.EmbassyButtonHelper = EmbassyButtonHelper;

export default EmbassyButtonHelper;
