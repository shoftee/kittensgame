import type { ButtonController } from "../components/ButtonController";
import clsx from "clsx";
import * as React from "react";

import WDescText from "./WDescText";
import WFlavorText from "./WFlavorText";
import WTooltipName from "./WTooltipName";

class ButtonModernHelper {
  static getSellTooltip(
    game: GamePage,
    model: SellTooltipModel,
  ): React.ReactElement {
    return (
      <div className="tooltip-inner">
        <WDescText
          description={$I("btn.sell.tooltip", [
            game.toDisplayPercentage(model.refundPercentage) + "%",
          ])}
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
    controller: ButtonController,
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
    const hasDetails = Boolean(
      prices?.length || effects?.length || (flavor && flavor != ""),
    );

    return (
      <div className="tooltip-inner">
        <WTooltipName name={model.tooltipName ? model.name : undefined} />
        <WDescText
          description={controller.getDescription(model)}
          hasDetails={hasDetails}
          hasPrices={Boolean(prices && prices.length)}
        />
        {renderAutomation(metadata)}
        {renderPollution(metadata)}
        {renderAlmostLimited(metadata)}
        {hasDetails ? (
          <React.Fragment>
            {ButtonModernHelper.renderPrices(prices)}
            {ButtonModernHelper.renderEffects(effects)}
            <WFlavorText flavor={flavor} />
          </React.Fragment>
        ) : null}
      </div>
    );
  }

  static renderPrices(prices?: PriceLineModel[]): React.ReactNode {
    if (!prices || !prices.length) {
      return null;
    }
    return prices.map((price, i) => renderPriceLine(price, i));
  }

  static renderEffects(
    effectsList?: EffectModel[],
    hideTitle?: boolean,
  ): React.ReactNode {
    if (!effectsList || !effectsList.length) {
      return null;
    }

    return (
      <React.Fragment>
        {!hideTitle ? (
          <div className="tooltip-divider resEffectsTxt">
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

function renderPriceLine(price: PriceLineModel, key: React.Key) {
  return buildPriceLineRecursive(price, 0, key);
}

function renderAutomation(metadata?: ButtonTooltipMetadata): React.ReactNode {
  if (!metadata || typeof metadata.isAutomationEnabled !== "boolean") {
    return null;
  }
  return (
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
  );
}

function renderPollution(metadata?: ButtonTooltipMetadata): React.ReactNode {
  if (
    !metadata ||
    !metadata.effects ||
    !(metadata.effects["cathPollutionPerTickProd"] > 0) ||
    !game.science.get("chemistry").researched ||
    game.opts.disablePollution
  ) {
    return null;
  }
  return (
    <div className="desc small pollution">{$I("btn.pollution.tooltip")}</div>
  );
}

function renderAlmostLimited(
  metadata?: ButtonTooltipMetadata,
): React.ReactNode {
  if (!metadata || !metadata.almostLimited) {
    return null;
  }
  return (
    <div className="desc small almostlimited">
      {$I("btn.almostlimited.tooltip")}
    </div>
  );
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
