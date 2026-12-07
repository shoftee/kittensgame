import * as React from "react";

import WCraftShortcut from "./WCraftShortcut";

interface WCraftRowProps {
  resource: GameResource;
  isEditMode: boolean;
  isHighlighted: boolean;
}

declare global {
  interface Window {
    WCraftRow: React.ComponentType<WCraftRowProps>;
  }
}

// The four craft shortcuts: 1%, 5%, 10%, and craft-all. The id is the CSS
// class fragment each cell gets (craft-1pc / craft-5pc / craft-10pc / all).
const CRAFT_SHORTCUTS = [
  { id: "1pc", craftFixed: 1, craftPercent: 0.01 },
  { id: "5pc", craftFixed: 25, craftPercent: 0.05 },
  { id: "10pc", craftFixed: 100, craftPercent: 0.1 },
  { id: "all", craftPercent: 1 },
];

const WCraftRow: React.FC<WCraftRowProps> = ({
  resource: res,
  isEditMode,
  isHighlighted: isHighlighted,
}) => {
  const getIsVisible = (r: GameResource) => {
    // Wood is special: it appears twice (resource + craft table) separately.
    return r.name === "wood" ? !r.isHiddenFromCrafting : !r.isHidden;
  };

  const getIsResInCraftTable = (res: GameResource, isEditMode: boolean) => {
    const recipe = game.workshop.getCraft(res.name);
    const hasVisibility = res.unlocked && recipe.unlocked;
    if (!hasVisibility || (!getIsVisible(res) && !isEditMode)) {
      return false;
    }
    return true;
  };

  const perTickNodeRef = React.useRef<HTMLDivElement>(null);
  const attachedNodeRef = React.useRef<HTMLElement | null>(null);

  // The row is also rendered while its craft is locked (null output), so the
  // tooltip must (re-)attach whenever the value cell actually appears, not
  // just once per mount.
  const isRendered = getIsResInCraftTable(res, isEditMode);

  React.useEffect(() => {
    const node = perTickNodeRef.current;
    if (!isRendered || !node || attachedNodeRef.current === node) {
      return;
    }
    attachedNodeRef.current = node;
    game.attachResourceTooltip(node, res);
  }, [res, isRendered]);

  if (!isRendered) {
    return null;
  }

  const recipe = game.workshop.getCraft(res.name);

  let resNameCss: React.CSSProperties = {};
  if (res.type === "uncommon") {
    resNameCss = { color: "Coral" };
  }
  if (res.type === "rare") {
    resNameCss = { color: "orange", textShadow: "1px 0px 10px Coral" };
  }
  if (res.color) {
    resNameCss = { color: res.color };
  }
  if (res.style) {
    resNameCss = { ...resNameCss, ...res.style };
  }

  const resVal = game.getDisplayValueExt(res.value);

  const toggleView = () => {
    if (res.name === "wood") {
      res.isHiddenFromCrafting = !res.isHiddenFromCrafting;
    } else {
      res.isHidden = !res.isHidden;
    }
  };
  const onClickName = (e: React.MouseEvent) => {
    if (isEditMode || e.ctrlKey) {
      toggleView();
    }
  };

  const rowClass =
    "res-row craft resource_" +
    res.name +
    (game.workshop.getEffectEngineer(res.name) !== 0 ? " craftEngineer " : "") +
    (isHighlighted ? " highlited" : "");

  const label = res.title || res.name;

  return (
    <div className={rowClass}>
      {isEditMode ? (
        <div className="res-cell">
          <input
            type="checkbox"
            checked={getIsVisible(res)}
            onClick={toggleView}
            onChange={() => {}}
            style={{ display: "inline-block" }}
          />
        </div>
      ) : null}
      <div
        className="res-cell resource-name"
        style={resNameCss}
        onClick={onClickName}
        title={label}
      >
        {label}
      </div>
      <div
        className="res-cell resource-value"
        ref={perTickNodeRef}
        title={resVal}
      >
        {resVal}
      </div>
      {!game.isReadOnly() &&
        CRAFT_SHORTCUTS.map((s) => (
          <WCraftShortcut
            key={s.id}
            resource={res}
            recipe={recipe}
            craftFixed={s.craftFixed}
            craftPercent={s.craftPercent}
          />
        ))}
    </div>
  );
};

// No memo: the GamePage mutates resource objects in place, so React.memo's prop
// comparator can't observe value changes. The classic shouldComponentUpdate is
// a no-op (always re-renders), so a plain function component matches it.
window.WCraftRow = WCraftRow;

export default WCraftRow;
