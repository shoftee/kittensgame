import clsx from "clsx";
import * as React from "react";

import WPriceLine from "../WPriceLine";
import WTooltipContent from "../WTooltipContent";

interface WCraftShortcutProps {
  recipe: CraftRecipe;
  craftFixed?: number;
  craftPercent: number;
}

declare global {
  interface Window {
    WCraftShortcut: React.FC<WCraftShortcutProps>;
  }
}

// The hover tooltip's content: one row per craft price, name + amount.
const CraftTooltipContent: React.FC<{
  recipe: CraftRecipe;
  craftPercent: number;
  craftFixed?: number;
}> = ({ recipe, craftFixed, craftPercent }) => {
  const prices = game.workshop.getCraftPrice(recipe);
  const allCount = game.workshop.getCraftAllCount(recipe.name);
  const ratioCount = Math.floor(allCount * craftPercent);
  // craftFixed specifies the minimum number of crafts, but it scales up with
  // ratioCount as well.
  const craftRowAmt = Math.max(craftFixed ?? 0, ratioCount);

  return (
    <div className="button_tooltip">
      {prices.map((price: ResourcePrice) => {
        const res = game.resPool.get(price.name);
        const val = price.val * craftRowAmt;
        const line: PriceLineModel = {
          title: res.title || res.name,
          displayValue: game.getDisplayValueExt(val),
          name: price.name,
          val,
          indent: 0,
          hasResources: res.value >= val,
        };
        return <WPriceLine key={price.name} price={line} />;
      })}
    </div>
  );
};

const WCraftShortcut: React.FC<WCraftShortcutProps> = ({
  recipe,
  craftFixed,
  craftPercent,
}) => {
  const linkBlockRef = React.useRef<HTMLDivElement>(null);
  const shortcutRef = React.useRef<HTMLDivElement>(null);

  const allCount = game.workshop.getCraftAllCount(recipe.name);
  const craftRatio = game.getResCraftRatio(recipe.name);

  let craftRowAmt = craftFixed ?? 0;
  if (craftFixed !== undefined && craftFixed < allCount * craftPercent) {
    craftRowAmt = Math.floor(allCount * craftPercent);
  }

  const hasMinAmt = () => {
    const minAmt = game.fulfillment.maxAffordable(`craft:${recipe.name}`);
    return minAmt > 0 && minAmt < Number.MAX_VALUE;
  };

  const doCraft = () => {
    const craftCount = game.workshop.getCraftAllCount(recipe.name);
    const ratioCount = Math.floor(craftCount * craftPercent);
    const num = Math.max(craftFixed ?? 0, ratioCount);
    game.craft(recipe.name, num);
  };

  const doCraftAll = () => {
    game.craftAll(recipe.name);
  };

  React.useEffect(() => {
    return () => {
      const node = linkBlockRef.current;
      if (node) {
        dojo.destroy(node.firstChild);
      }
    };
  }, []);

  let elem: React.ReactNode;
  const cssClasses = ["res-cell", "craft-link"];
  if (craftPercent === 1) {
    const allClasses = [...cssClasses, "all"];
    if (hasMinAmt()) {
      elem = (
        <div
          className={clsx(allClasses)}
          onClick={doCraftAll}
          title={`+${getDisplayValue(allCount * (1 + craftRatio))}`}
        >
          {$I("resources.craftTable.all")}
        </div>
      );
    } else {
      elem = <div className={clsx(allClasses)} />;
    }
  } else {
    const percentClasses = [...cssClasses, `craft-${craftPercent * 100}pc`];
    if (game.fulfillment.affordableAt(`craft:${recipe.name}`, craftRowAmt)) {
      const label = game.opts.usePercentageConsumptionValues ? (
        `${craftPercent * 100}%`
      ) : (
        <>
          <span className="plusPrefix">+</span>
          {getDisplayValue(craftRowAmt * (1 + craftRatio))}
        </>
      );
      elem = (
        <div
          ref={shortcutRef}
          className={clsx(percentClasses)}
          onClick={doCraft}
          title={
            game.opts.usePercentageConsumptionValues
              ? `+${getDisplayValue(craftRowAmt * (1 + craftRatio))}`
              : `${craftPercent * 100}%`
          }
        >
          {label}
        </div>
      );
    } else {
      elem = <div ref={shortcutRef} className={clsx(percentClasses)} />;
    }
  }

  return (
    <div ref={linkBlockRef} style={{ display: "contents" }}>
      {elem}
      {craftPercent !== 1 && (
        <WTooltipContent target={shortcutRef} left={60}>
          <CraftTooltipContent
            recipe={recipe}
            craftFixed={craftFixed}
            craftPercent={craftPercent}
          />
        </WTooltipContent>
      )}
    </div>
  );

  function getDisplayValue(amount: number) {
    return game.getDisplayValueExt(amount, false, false, 0);
  }
};

window.WCraftShortcut = WCraftShortcut;

export default WCraftShortcut;
