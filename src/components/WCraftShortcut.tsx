import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

interface WCraftShortcutProps {
  resource: GameResource;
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
      {prices.map((price: { name: string; val: number }) => {
        const res = game.resPool.get(price.name);
        return (
          <div style={{ clear: "both" }} key={price.name}>
            <span style={{ float: "left" }}>{res.title || res.name}</span>
            <span style={{ float: "right", paddingLeft: "6px" }}>
              {game.getDisplayValueExt(price.val * craftRowAmt)}
            </span>
          </div>
        );
      })}
    </div>
  );
};

const WCraftShortcut: React.FC<WCraftShortcutProps> = ({
  resource: res,
  recipe,
  craftFixed,
  craftPercent,
}) => {
  const linkBlockRef = React.useRef<HTMLDivElement>(null);

  const allCount = game.workshop.getCraftAllCount(res.name);
  const craftRatio = game.getResCraftRatio(res.name);
  const craftPrices = game.workshop.getCraftPrice(recipe);

  let craftRowAmt = craftFixed ?? 0;
  if (craftFixed !== undefined && craftFixed < allCount * craftPercent) {
    craftRowAmt = Math.floor(allCount * craftPercent);
  }

  const hasMinAmt = () => {
    let minAmt = Number.MAX_VALUE;
    for (let j = 0; j < craftPrices.length; j++) {
      const totalRes = game.resPool.get(craftPrices[j].name).value;
      const allAmt = Math.floor(totalRes / craftPrices[j].val);
      if (allAmt < minAmt) {
        minAmt = allAmt;
      }
    }
    return minAmt > 0 && minAmt < Number.MAX_VALUE;
  };

  const doCraft = () => {
    const craftCount = game.workshop.getCraftAllCount(res.name);
    const ratioCount = Math.floor(craftCount * craftPercent);
    const num = Math.max(craftFixed ?? 0, ratioCount);
    game.craft(res.name, num);
  };

  const doCraftAll = () => {
    game.craftAll(res.name);
  };

  // Hover tooltip showing the craft prices (shared #tooltip via
  // UIUtils.attachTooltip). The content is a React component serialized for
  // the shared tooltip's HTML provider.
  React.useEffect(() => {
    if (craftPercent === 1) {
      return; // no craftAll tooltip
    }
    const node = linkBlockRef.current;
    if (node && node.firstChild) {
      const html = renderToStaticMarkup(
        <CraftTooltipContent
          recipe={recipe}
          craftFixed={craftFixed}
          craftPercent={craftPercent}
        />,
      );
      UIUtils.attachTooltip(
        game,
        node.firstChild as HTMLElement,
        0,
        60,
        () => html,
      );
    }
  }, [recipe, craftPercent, craftFixed, res]);

  React.useEffect(() => {
    return () => {
      const node = linkBlockRef.current;
      if (node) {
        dojo.destroy(node.firstChild);
      }
    };
  }, []);

  let elem: React.ReactNode;
  const cssClasses = "res-cell craft-link ";
  if (craftPercent === 1) {
    const cls = cssClasses + "all";
    if (hasMinAmt()) {
      elem = (
        <div
          className={cls}
          onClick={doCraftAll}
          title={`+${getDisplayValue(allCount * (1 + craftRatio))}`}
        >
          {$I("resources.craftTable.all")}
        </div>
      );
    } else {
      elem = <div className={cls} />;
    }
  } else {
    const cls = cssClasses + "craft-" + craftPercent * 100 + "pc";
    if (game.resPool.hasRes(craftPrices, craftRowAmt)) {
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
          className={cls}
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
      elem = <div className={cls} />;
    }
  }

  return (
    <div ref={linkBlockRef} style={{ display: "contents" }}>
      {elem}
    </div>
  );

  function getDisplayValue(amount: number) {
    return game.getDisplayValueExt(amount, undefined, undefined, 0);
  }
};

window.WCraftShortcut = WCraftShortcut;

export default WCraftShortcut;
