class ButtonModernHelper {
  static getSellTooltip(game: GamePage, model: ButtonTooltipModel): string {
    const tooltip = dojo.create("div", { className: "tooltip-inner" }, null);
    dojo.create(
      "div",
      {
        innerHTML: $I("btn.sell.tooltip", [
          game.toDisplayPercentage(model.refundPercentage) + "%",
        ]),
        className: "desc",
      },
      tooltip,
    );

    //Enumerate which prices cannot be refunded
    if (Array.isArray(model.prices)) {
      model.prices.forEach(function (price) {
        const res = game.resPool.get(price.name);
        if (price.isTemporary || !res.isRefundable(game)) {
          dojo.create(
            "div",
            {
              className: "desc small",
              innerHTML: $I("btn.sell.res.not.refundable", [res.title]),
            },
            tooltip,
          );
        }
      });
    }

    return tooltip.outerHTML;
  }

  static getTooltipHTML(
    controller: com.nuclearunicorn.game.ui.ButtonController,
    model: ButtonTooltipModel,
  ): string {
    //Some aspects of the metadata may have changed, so fetch the latest version of the model:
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

    const descDiv = dojo.create(
      "div",
      {
        innerHTML: controller.getDescription(model),
        className: "desc",
      },
      tooltip,
    );

    if (
      model.metadata &&
      typeof model.metadata.isAutomationEnabled == "boolean"
    ) {
      //undefined or null don't count here
      dojo.create(
        "div",
        {
          innerHTML: model.metadata.isAutomationEnabled
            ? $I("btn.aon.tooltip")
            : $I("btn.aoff.tooltip"),
          className:
            "desc small" +
            (model.metadata.isAutomationEnabled ? " auto-on" : " auto-off"),
        },
        tooltip,
      );
    }

    if (
      model.metadata &&
      model.metadata.effects &&
      model.metadata.effects["cathPollutionPerTickProd"] > 0 &&
      controller.game.science.get("chemistry").researched &&
      !controller.game.opts.disablePollution
    ) {
      dojo.create(
        "div",
        {
          innerHTML: $I("btn.pollution.tooltip"),
          className: "desc small pollution",
        },
        tooltip,
      );
    }

    if (model.metadata && model.metadata.almostLimited) {
      dojo.create(
        "div",
        {
          innerHTML: $I("btn.almostlimited.tooltip"),
          className: "desc small almostlimited",
        },
        tooltip,
      );
    }

    const prices = model.priceModels;
    const effects = model.effectModels;
    const flavor = model.flavor;
    if (prices || effects || (flavor && flavor != "")) {
      dojo.style(descDiv, "paddingBottom", "8px");

      if (prices && prices.length) {
        dojo.style(descDiv, "borderBottom", "1px solid gray");
        ButtonModernHelper.renderPrices(tooltip, model);
      }

      if (effects) {
        ButtonModernHelper.renderEffects(tooltip, effects);
      }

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

  static renderPrices(tooltip: HTMLElement, model: ButtonTooltipModel) {
    const prices = model.priceModels ?? [];
    if (!prices.length) {
      return;
    }
    for (const price of prices) {
      ButtonModernHelper._renderPriceLine(tooltip, price);
    }
  }

  static _renderPriceLine(tooltip: HTMLElement, price: PriceLineModel) {
    const priceItemNode = dojo.create(
      "div",
      {
        className: "price-block",
        style: {
          overflow: "hidden",
        },
      },
      tooltip,
    );

    const nameSpan = dojo.create(
      "span",
      {
        innerHTML: price.title,
        style: { float: "left", paddingRight: "10px" },
      },
      priceItemNode,
    );

    const priceSpan = dojo.create(
      "span",
      {
        innerHTML: price.displayValue,
        className: price.hasResources ? "" : "noRes",
        style: {
          float: "right",
        },
      },
      priceItemNode,
    );

    if (price.children && price.children.length) {
      for (const child of price.children) {
        const compSpan = ButtonModernHelper._renderPriceLine(tooltip, child);
        for (let k = 0; k < child.indent; ++k) {
          compSpan.name.innerHTML =
            "&nbsp;&nbsp;&nbsp;" + compSpan.name.innerHTML;
        }
        //mark unrolled price component as raw
        compSpan.name.className = "rawRes";
      }
    }
    return { name: nameSpan, price: priceSpan };
  }

  static renderEffects(
    tooltip: HTMLElement,
    effectsList: ButtonTooltipModel["effectModels"],
    hideTitle?: boolean,
  ) {
    if (!effectsList || !effectsList.length) {
      return;
    }

    if (!hideTitle) {
      dojo.create(
        "div",
        {
          innerHTML: $I("res.effects") + ":",
          className: "tooltip-divider" + " resEffectsTxt",
          style: {
            textAlign: "center",
            width: "100%",
            borderBottom: "1px solid gray",
            paddingBottom: "4px",
            marginBottom: "8px",
          },
        },
        tooltip,
      );
    }

    //-----------------------------------------

    for (const effectModel of effectsList) {
      dojo.create(
        "div",
        {
          innerHTML:
            effectModel.displayEffectName +
            ": " +
            effectModel.displayEffectValue,
          className: "effectName",
        },
        tooltip,
      );
    }
  }
}

window.ButtonModernHelper = ButtonModernHelper;

export default ButtonModernHelper;
