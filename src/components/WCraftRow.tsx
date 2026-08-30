import * as React from "react";
import { createElement } from "react";

interface WCraftRowProps {
  resource: GameResource;
  isEditMode: boolean;
  isRequired: boolean;
}

declare global {
  interface Window {
    WCraftRow: React.ComponentType<WCraftRowProps>;
  }
}

// The four craft shortcuts: 1%, 5%, 10%, and craft-all.
const CRAFT_SHORTCUTS = [
  { craftFixed: 1, craftPercent: 0.01 },
  { craftFixed: 25, craftPercent: 0.05 },
  { craftFixed: 100, craftPercent: 0.1 },
  { craftPercent: 1 },
];

const WCraftRow: React.FC<WCraftRowProps> = ({
  resource: res,
  isEditMode,
  isRequired,
}) => {
  const perTickNodeRef = React.useRef<HTMLDivElement>(null);

  // Attach the per-tick resource tooltip on mount (mirrors componentDidMount).
  React.useEffect(() => {
    const node = perTickNodeRef.current;
    if (node) {
      game.attachResourceTooltip(node, res);
    }
  }, [res]);

  const getIsVisible = (r: GameResource = res) => {
    // Wood is special: it appears twice (resource + craft table) separately.
    return r.name === "wood" ? !r.isHiddenFromCrafting : !r.isHidden;
  };

  const getIsResInCraftTable = (
    r: GameResource = res,
    props: WCraftRowProps = { resource: res, isEditMode, isRequired },
  ) => {
    const recipe = game.workshop.getCraft(r.name);
    const hasVisibility = r.unlocked && recipe.unlocked;
    if (!hasVisibility || (!getIsVisible(r) && !props.isEditMode)) {
      return false;
    }
    return true;
  };

  if (!getIsResInCraftTable()) {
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
    (isRequired ? " highlited" : "");

  return (
    <div className={rowClass}>
      {isEditMode ? (
        <div className="res-cell">
          <input
            type="checkbox"
            checked={getIsVisible()}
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
        title={res.title || res.name}
      >
        {res.title || res.name}
      </div>
      <div
        className="res-cell resource-value"
        ref={perTickNodeRef}
        title={resVal}
      >
        {resVal}
      </div>
      {CRAFT_SHORTCUTS.map((s) =>
        game.isReadOnly() ? null : (
          createElement(window.WCraftShortcut, {
            resource: res,
            recipe,
            craftFixed: s.craftFixed,
            craftPercent: s.craftPercent,
            key: s.craftPercent,
          })
        ),
      )}
    </div>
  );
};

// No memo: the game mutates resource objects in place, so React.memo's prop
// comparator can't observe value changes. The classic shouldComponentUpdate is
// a no-op (always re-renders), so a plain function component matches it.
window.WCraftRow = WCraftRow;

export default WCraftRow;
