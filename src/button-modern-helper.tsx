import clsx from "clsx";
import * as React from "react";

class ButtonModernHelper {
  static getSellTooltip(
    game: GamePage,
    model: ButtonTooltipModel,
  ): React.ReactElement {
    return (
      <div className="tooltip-inner">
        <div
          className="desc"
          dangerouslySetInnerHTML={{
            __html: $I("btn.sell.tooltip", [
              game.toDisplayPercentage(model.refundPercentage) + "%",
            ]),
          }}
        />
        {model.prices.map((price, i) => {
          const res = game.resPool.get(price.name);
          if (price.isTemporary || !res.isRefundable(game)) {
            return (
              <div
                className="desc small"
                key={i}
                dangerouslySetInnerHTML={{
                  __html: $I("btn.sell.res.not.refundable", [res.title]),
                }}
              />
            );
          }
          return null;
        })}
      </div>
    );
  }

  static getTooltipHTML(
    controller: com.nuclearunicorn.game.ui.ButtonController,
    model: ButtonTooltipModel,
  ): React.ReactElement {
    // Some aspects of the metadata may have changed,
    // so fetch the latest version of the model:
    model = controller.fetchModel(model.options);
    controller.fetchExtendedModel(model);

    const metadata = model.metadata;
    const prices = model.priceModels;
    const effects = model.effectModels;
    const flavor = model.flavor;
    const hasDetails =
      prices || effects || (flavor && flavor != "") ? true : false;

    return (
      <div className="tooltip-inner">
        {model.tooltipName ? (
          <div
            className="tooltip-divider"
            dangerouslySetInnerHTML={{ __html: model.name }}
          />
        ) : null}
        <div
          className="desc"
          style={
            hasDetails
              ? {
                  paddingBottom: "8px",
                  borderBottom: prices && prices.length ? "1px solid gray" : "",
                }
              : { paddingBottom: "4px" }
          }
          dangerouslySetInnerHTML={{ __html: controller.getDescription(model) }}
        />
        {metadata && typeof metadata.isAutomationEnabled === "boolean" ? (
          <div
            className={clsx(
              "desc",
              "small",
              metadata.isAutomationEnabled ? "auto-on" : "auto-off",
            )}
          >
            {metadata.isAutomationEnabled
              ? $I("btn.aon.tooltip")
              : $I("btn.aoff.tooltip")}
          </div>
        ) : null}
        {metadata &&
        metadata.effects &&
        metadata.effects["cathPollutionPerTickProd"] > 0 &&
        controller.game.science.get("chemistry").researched &&
        !controller.game.opts.disablePollution ? (
          <div className="desc small pollution">
            {$I("btn.pollution.tooltip")}
          </div>
        ) : null}
        {metadata && metadata.almostLimited ? (
          <div className="desc small almostlimited">
            {$I("btn.almostlimited.tooltip")}
          </div>
        ) : null}
        {hasDetails ? (
          <React.Fragment>
            {prices && prices.length
              ? ButtonModernHelper.renderPrices(prices)
              : null}
            {effects ? ButtonModernHelper.renderEffects(effects) : null}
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

  static renderPrices(prices: PriceLineModel[]): React.ReactNode {
    if (!prices.length) {
      return null;
    }
    return prices.map((price, i) =>
      ButtonModernHelper.renderPriceLine(price, i),
    );
  }

  static renderPriceLine(price: PriceLineModel, key: React.Key) {
    return buildPriceLineRecursive(price, 0, key);
  }

  static renderEffects(
    effectsList: EffectModel[],
    hideTitle?: boolean,
  ): React.ReactNode {
    if (!effectsList || !effectsList.length) {
      return null;
    }

    return (
      <React.Fragment>
        {!hideTitle ? (
          <div
            className="tooltip-divider resEffectsTxt"
            style={{
              textAlign: "center",
              width: "100%",
              borderBottom: "1px solid gray",
              paddingBottom: "4px",
              marginBottom: "8px",
            }}
          >
            {$I("res.effects")}:
          </div>
        ) : null}
        {effectsList.map((effectModel, i) => (
          <div className="effectName" key={i}>
            {effectModel.displayEffectName +
              ": " +
              effectModel.displayEffectValue}
          </div>
        ))}
      </React.Fragment>
    );
  }
}

function buildPriceLineRecursive(
  price: PriceLineModel,
  indent: number,
  key: React.Key,
) {
  return (
    <React.Fragment key={key}>
      <div className="price-block" style={{ overflow: "hidden" }}>
        <span
          className={clsx(indent && "rawRes")}
          style={{ float: "left", paddingRight: "10px" }}
        >
          {"\xa0".repeat(3 * indent)}
          {price.title}
        </span>
        <span
          className={clsx(!price.hasResources && "noRes")}
          style={{ float: "right" }}
        >
          {price.displayValue}
        </span>
      </div>
      {price.children
        ? price.children.map((child, i) =>
            buildPriceLineRecursive(child, indent + 1, key + "-" + i),
          )
        : null}
    </React.Fragment>
  );
}

window.ButtonModernHelper = ButtonModernHelper;

export default ButtonModernHelper;
