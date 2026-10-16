import clsx from "clsx";
import * as React from "react";

import WDescText from "./WDescText";
import WFlavorText from "./WFlavorText";
import WTooltipName from "./WTooltipName";

export interface ButtonTooltipOptions {
  showName?: boolean;
  simplePrices?: boolean;
  multiplyEffects?: boolean;
}

export class ButtonTooltipController {
  constructor(protected readonly options: ButtonTooltipOptions = {}) {}

  showName(_model: ButtonTooltipModel): boolean {
    return this.options.showName ?? false;
  }

  simplePrices(_model: ButtonTooltipModel): boolean {
    return this.options.simplePrices ?? true;
  }

  multiplyEffects(_model: ButtonTooltipModel): boolean {
    return this.options.multiplyEffects ?? false;
  }

  getSellTooltip(model: SellTooltipModel): React.ReactElement {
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

  build(model: ButtonTooltipModel): React.ReactElement {
    this.extendModel(model);

    const metadata = model.metadata;
    const prices = model.priceModels;
    const effects = model.effectModels;
    const flavor = model.flavor;
    const hasDetails = Boolean(
      prices?.length || effects?.length || (flavor && flavor != ""),
    );

    return (
      <div className="tooltip-inner">
        <WTooltipName name={this.showName(model) ? model.name : undefined} />
        <WDescText
          description={model.description}
          hasDetails={hasDetails}
          hasPrices={Boolean(prices && prices.length)}
        />
        {this.renderMetadataRows(metadata)}
        {hasDetails ? (
          <React.Fragment>
            {this.renderPrices(prices)}
            {this.renderEffects(effects)}
            <WFlavorText flavor={flavor} />
          </React.Fragment>
        ) : null}
      </div>
    );
  }

  renderMetadataRows(metadata?: ButtonTooltipMetadata): React.ReactNode {
    return (
      <React.Fragment>
        {renderAutomation(metadata)}
        {renderPollution(metadata)}
        {renderAlmostLimited(metadata)}
      </React.Fragment>
    );
  }

  renderPrices(prices?: PriceLineModel[]): React.ReactNode {
    if (!prices || !prices.length) {
      return null;
    }
    return prices.map((price, i) => buildPriceLineRecursive(price, 0, i));
  }

  renderEffects(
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

  extendModel(model: ButtonTooltipModel): void {
    model.priceModels = this.buildPriceModels(model);
    model.flavor = this.getFlavor(model);
    this.updateEffectModels(model);
  }

  getFlavor(_model: ButtonTooltipModel): string | undefined {
    return undefined;
  }

  getEffects(_model: ButtonTooltipModel): Record<string, number> | undefined {
    return undefined;
  }

  getTotalEffects(
    _model: ButtonTooltipModel,
  ): Record<string, number> | undefined {
    return undefined;
  }

  projectEffectValue(
    _model: ButtonTooltipModel,
    _effectName: string,
    currentValue: number,
  ): number {
    return currentValue;
  }

  buildPriceModels(model: ButtonTooltipModel): PriceLineModel[] {
    const prices = model.prices;
    const priceModels = [];

    if (prices) {
      for (let i = 0; i < prices.length; i++) {
        const price = prices[i];
        priceModels.push(this.createPriceLineModel(model, price));
      }
    }
    return priceModels;
  }

  createPriceLineModel(
    model: ButtonTooltipModel,
    price: PriceSource,
  ): PriceLineModel {
    return this.buildPriceLineModel(price, this.simplePrices(model));
  }

  buildPriceLineModel(
    price: PriceSource,
    simplePrices?: boolean,
    indent?: number,
  ): PriceLineModel {
    const res = game.resPool.get(price.name);
    const hasRes = res.value >= price.val;

    let hasLimitIssue = !!(
      res.maxValue &&
      ((price.val > res.maxValue && !indent) ||
        (price.baseVal as number) > res.maxValue)
    );
    if (price.val == Infinity && !indent) {
      hasLimitIssue = true;
    }
    const asterisk = hasLimitIssue ? "*" : "";

    let displayValue =
      hasRes || simplePrices
        ? game.getDisplayValueExt(price.val)
        : game.getDisplayValueExt(res.value) +
          " / " +
          game.getDisplayValueExt(price.val) +
          asterisk;
    const resPerTick = game.getResourcePerTick(res.name, true);
    let eta = 0;
    if (!hasRes && resPerTick > 0 && !simplePrices) {
      eta = (price.val - res.value) / (resPerTick * game.getTicksPerSecondUI());
      if (eta >= 1) {
        displayValue += " (" + game.toDisplaySeconds(eta) + ")";
      }
    }

    if (!indent) {
      indent = 0;
    }

    const result: PriceLineModel = {
      title: res.title || res.name,
      name: price.name,
      val: price.val,
      hasResources: hasRes,
      displayValue: displayValue,
      indent: indent,
      eta: eta,
      hasLimitIssue: hasLimitIssue,
    };

    if (!hasRes && res.craftable && !simplePrices && res.name != "wood") {
      const craft = game.workshop.getCraft(res.name as CraftName);
      const diff = price.val - res.value;

      if (craft.unlocked && isFinite(diff)) {
        const craftRatio = game.getResCraftRatio(res.name);
        result.title = "+ " + result.title;
        const children: PriceLineModel[] = [];
        result.children = children;

        const components = game.workshop.getCraftPrice(craft);
        for (const j in components) {
          let val = Math.ceil((components[j].val * diff) / (1 + craftRatio));
          const remainder = val % components[j].val;
          if (remainder != 0 && isFinite(remainder)) {
            val += components[j].val - remainder;
          }

          const comp: PriceSource = {
            name: components[j].name,
            val: val,
            baseVal: components[j].val,
          };

          const compResult = this.buildPriceLineModel(
            comp,
            simplePrices,
            indent + 1,
          );
          children.push(compResult);
        }
      }
    }

    return result;
  }

  updateEffectModels(model: ButtonTooltipModel): void {
    const effectsList = this.getEffects(model);
    model.effectModels = [];
    if (!effectsList || Object.keys(effectsList).length === 0) {
      return;
    }

    let displayEffects = effectsList;
    const isEffectMultiplierEnabled =
      this.multiplyEffects(model) && game.ui.isEffectMultiplierEnabled();
    if (isEffectMultiplierEnabled) {
      displayEffects = this.getTotalEffects(model) || effectsList;
    }
    for (const effectName in effectsList) {
      const effectMeta = game.getEffectMeta(effectName);
      let effectValue = displayEffects[effectName];
      if (
        !isEffectMultiplierEnabled &&
        effectMeta.calculation !== "nonProportional"
      ) {
        effectValue = this.projectEffectValue(model, effectName, effectValue);
      }

      const displayParams = game.getEffectDisplayParams(
        effectName,
        effectValue,
        false,
      );

      if (displayParams) {
        model.effectModels.push(displayParams);
      }
    }
  }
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

export default ButtonTooltipController;
