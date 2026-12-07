import clsx from "clsx";
import * as React from "react";

interface WResourceRowProps {
  resource: GameResource;
  isEditMode: boolean;
  isHighlighted: boolean;
  showHiddenResources: boolean;
  isTemporalParadox: boolean;
}

// Parameter is optional; if not given, defaults to the current resource.
function getIsVisible(r: GameResource) {
  return !r.isHidden;
}

function getIsResInMainTable(
  r: GameResource,
  showHiddenResources: boolean,
  isEditMode: boolean,
): boolean {
  if (!r.visible && !showHiddenResources) {
    return false;
  }
  const hasVisibility = r.unlocked || (r.name === "kittens" && r.maxValue);
  if (!hasVisibility || (!getIsVisible(r) && !isEditMode)) {
    return false;
  }
  // migrate dual resources (e.g. blueprint) to lower table once craft recipe is unlocked
  if (
    game.resPool.isNormalCraftableResource(r) &&
    game.workshop.getCraft(r.name).unlocked
  ) {
    return false;
  }
  // Else, resource is visible && unlocked && not displayed somewhere else instead:
  return true;
}

function getSpecialClassName(resourceAmount: number) {
  let specialClass = "";
  if (resourceAmount === 420) {
    specialClass = " blaze";
  } else if (resourceAmount === 666) {
    specialClass = " hail";
  } else if (resourceAmount === 777 || resourceAmount === 7777) {
    specialClass = " pray";
  } else if (resourceAmount === 1337) {
    specialClass = " leet";
  } else if (resourceAmount === 888 || resourceAmount === 8888) {
    specialClass = " lucky";
  } else if (resourceAmount === 42) {
    specialClass = " cosmic";
  } else if (resourceAmount === 69) {
    specialClass = " nice";
  } else if (resourceAmount === 404) {
    specialClass = " notfound";
  }
  return specialClass;
}

// A resource row in the left-column resource table. The classic component had
// a shouldComponentUpdate that re-rendered only while the row was visible in
// the main table; here the parent re-renders every tick and propagates the
// in-place-mutated resource, so a plain function component reproduces it.
const WResourceRow: React.FC<WResourceRowProps> = (props) => {
  const { resource: res, isEditMode, isHighlighted, isTemporalParadox } = props;

  const perTickNodeRef = React.useRef<HTMLDivElement>(null);
  const attachedNodeRef = React.useRef<HTMLElement | null>(null);

  // The row is also rendered while its resource is invisible (null output),
  // so the tooltip must (re-)attach whenever the per-tick cell actually
  // appears, not just once per mount.
  const isRendered = getIsResInMainTable(
    res,
    props.showHiddenResources,
    props.isEditMode,
  );

  React.useEffect(() => {
    const node = perTickNodeRef.current;
    if (!isRendered || !node || attachedNodeRef.current === node) {
      return;
    }
    attachedNodeRef.current = node;
    game.attachResourceTooltip(node, res);
  }, [res, isRendered]);

  const isTimeParadox = isTemporalParadox;

  let perTick = isTimeParadox ? 0 : game.getResourcePerTick(res.name, true);
  perTick = game.opts.usePerSecondValues
    ? perTick * game.getTicksPerSecondUI()
    : perTick;
  let postfix = game.opts.usePerSecondValues ? "/" + $I("unit.s") : "";
  if (game.opts.usePercentageResourceValues && res.maxValue) {
    perTick = Number(((perTick / res.maxValue) * 100).toFixed(2));
    postfix = "%" + postfix;
  }

  const perTickVal =
    game.getResourcePerTick(res.name, false) ||
    game.getResourcePerTickConvertion(res.name)
      ? game.getDisplayValueExt(perTick, true, false) + postfix
      : res.calculatePerDay
        ? game.getDisplayValueExt(
            game.getResourcePerDay(res.name),
            true,
            false,
          ) +
          "/" +
          $I("unit.d")
        : res.calculateOnYear
          ? game.getDisplayValueExt(
              game.getResourceOnYearProduction(res.name),
              true,
              false,
            ) +
            "/" +
            $I("unit.y")
          : "";

  let resNameCss: React.CSSProperties = {};
  if (res.type === "uncommon") {
    resNameCss = { color: "Coral" };
  } else if (res.type === "rare") {
    resNameCss = { color: "orange", textShadow: "1px 0px 10px Coral" };
  }
  if (res.color) {
    resNameCss = { color: res.color };
  }
  if (res.style) {
    resNameCss = { ...resNameCss, ...(res.style as React.CSSProperties) };
  }

  let limitClassName = "";
  if (res.value > res.maxValue * 0.95 && res.maxValue > 0) {
    limitClassName = "resLimitNotice";
  } else if (res.value > res.maxValue * 0.75 && res.maxValue > 0) {
    limitClassName = "resLimitWarn";
  }

  //weather mod
  const season = game.calendar.getCurSeason();
  let weatherModValue: string | undefined;
  let weatherModClassName: string | undefined;

  if (season.modifiers[res.name] && perTick !== 0) {
    let modifier = game.calendar.getWeatherMod(res);
    if (modifier === 0) {
      modifier = -100;
    } else {
      modifier = Math.max(Math.round((modifier - 1) * 100), -99);
    }
    weatherModValue = modifier
      ? "[" + (modifier > 0 ? "+" : "") + modifier.toFixed() + "%]"
      : "";

    if (modifier > 0) {
      weatherModClassName = "positive-weather";
    } else if (modifier < 0) {
      weatherModClassName = "negative-weather";
    }
  }

  let hasLeaderBonus = false;
  const currentLeader = game.village.leader;
  if (currentLeader && currentLeader.job) {
    const currentLeaderJob = game.village.getJob(currentLeader.job);
    if (currentLeaderJob) {
      for (const jobResName in currentLeaderJob.modifiers) {
        if (res.name === jobResName) {
          hasLeaderBonus = true;
          break;
        }
      }
    }
  }

  let resPercent = "";
  if (res.maxValue) {
    resPercent =
      ((res.value / res.maxValue) * 100).toFixed() +
      "%/" +
      game.getDisplayValueExt(res.maxValue);
  } else {
    // Display value with 1 digit of precision
    resPercent = game.getDisplayValueExt(
      Math.round(res.value),
      false,
      false,
      1,
    );
  }

  const toggleView = () => {
    game.resPool.setResourceIsHidden(res.name, !res.isHidden);
  };
  const onClickName = (e: React.MouseEvent) => {
    if (isEditMode || e.ctrlKey || e.metaKey) {
      toggleView();
    }
  };

  // Only render this resource if it's unlocked, visible, etc.
  if (!isRendered) {
    return null;
  }

  const label = res.title || res.name;

  return (
    <div
      role="row"
      className={clsx(
        "res-row",
        `resource_${res.name}`,
        hasLeaderBonus && "resLeaderBonus",
        isHighlighted && "highlited", // TODO(shoftee): for the love of god fix this typo
        !res.visible && "hidden",
      )}
    >
      {isEditMode ? (
        <div className="res-cell">
          <input
            type="checkbox"
            checked={getIsVisible(res)}
            title={"Toggle " + $I("resources." + res.name + ".title")}
            onClick={toggleView}
            // Added because React complains about untracked checkboxes otherwise.
            // TODO(shoftee): address this at some point
            onChange={() => {}}
            style={{ display: "inline-block" }}
          />
        </div>
      ) : null}

      <div
        className="res-cell resource-name"
        style={resNameCss}
        onClick={onClickName}
        title={`${label} ${resPercent} ${perTickVal}`}
        role="gridcell"
        tabIndex={0}
      >
        {label}
      </div>
      <div
        className={clsx(
          "res-cell",
          "resAmount",
          limitClassName,
          getSpecialClassName(res.value),
        )}
        role="gridcell"
      >
        {game.getDisplayValueExt(res.value)}
      </div>
      <div className="res-cell maxRes" role="gridcell">
        {res.maxValue ? "/" + game.getDisplayValueExt(res.maxValue) : ""}
      </div>
      <div className="res-cell resPerTick" role="gridcell" ref={perTickNodeRef}>
        {isTimeParadox ? "???" : perTickVal}
      </div>
      <div className={clsx("res-cell", weatherModClassName)} role="gridcell">
        {weatherModValue}
      </div>
    </div>
  );
};

declare global {
  interface Window {
    WResourceRow: React.ComponentType<WResourceRowProps>;
  }
}

window.WResourceRow = WResourceRow;

export default WResourceRow;
