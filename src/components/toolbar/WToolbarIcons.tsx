import clsx from "clsx";
import * as React from "react";

import WToolbarIconContainer from "./WToolbarIconContainer";

interface WToolbarIconsProps {
  game: GamePage;
}

const WToolbarHappiness: React.FC<WToolbarIconsProps> = ({ game }) => {
  if (game.village.getKittens() <= 5) {
    return null;
  }

  const getTooltip = () => {
    const base = game.getEffect("happiness");
    const challengeHappiness = game.getEffect("challengeHappiness");
    const lines: React.ReactNode[] = [
      <React.Fragment key="base">
        {$I("village.happiness.base")}:{" "}
        {game.getDisplayValueExt(100 + challengeHappiness, false, false, 0)}%
        <br />
      </React.Fragment>,
      <React.Fragment key="buildings">
        {$I("village.happiness.buildings")}: +{Math.floor(base)}%
        <br />
      </React.Fragment>,
    ];

    let resHappiness = 0;
    const resources = game.resPool.resources;
    const happinessPerLuxury = 10 + game.getEffect("luxuryHappinessBonus");
    for (const res of resources) {
      if (res.type != "common" && res.value > 0) {
        resHappiness += happinessPerLuxury;
        if (res.name == "elderBox" && game.resPool.get("wrappingPaper").value) {
          resHappiness -= happinessPerLuxury;
        }
        if (res.type == "uncommon") {
          resHappiness += game.getEffect("consumableLuxuryHappiness");
        }
      }
    }
    lines.push(
      <React.Fragment key="rare">
        {$I("village.happiness.rare.resources")}: +
        {game.getDisplayValueExt(resHappiness, false, false, 0)}%<br />
      </React.Fragment>,
    );

    const karma = game.village.getHappinessFromKarma();
    if (karma > 0) {
      lines.push(
        <React.Fragment key="karma">
          {$I("village.happiness.karma")}: +
          {game.getDisplayValueExt(karma, false, false, 0)}%<br />
        </React.Fragment>,
      );
    }

    if (game.calendar.festivalDays > 0) {
      const festivalHappinessEffect =
        30 * (1 + game.getEffect("festivalRatio"));
      lines.push(
        <React.Fragment key="festival">
          {$I("village.happiness.festival")}: +
          {game.getDisplayValueExt(festivalHappinessEffect, false, false, 0)}%
          <br />
        </React.Fragment>,
      );
    }

    const unhappiness =
        game.village.getUnhappiness() /
        (1 + game.getEffect("unhappinessRatio")),
      unhappinessReduction = unhappiness * game.getEffect("unhappinessRatio");
    const environmentEffect = game.village.getEnvironmentEffect();
    lines.push(
      <React.Fragment key="penalty">
        {$I("village.happiness.penalty")}: -
        {game.getDisplayValueExt(
          unhappiness + unhappinessReduction,
          false,
          false,
          0,
        )}
        %<br />
      </React.Fragment>,
      <React.Fragment key="penalty-base">
        * {$I("village.happiness.penalty.base")}: -
        {game.getDisplayValueExt(unhappiness, false, false, 0)}%<br />
      </React.Fragment>,
      <React.Fragment key="penalty-mitigated">
        * {$I("village.happiness.penalty.mitigated")}:{" "}
        {game.getDisplayValueExt(-unhappinessReduction, false, false, 0)}%
        <br />
      </React.Fragment>,
      <React.Fragment key="environment">
        {$I("village.happiness.environment")}:{" "}
        {game.getDisplayValueExt(environmentEffect, false, false, 0)}%<br />
      </React.Fragment>,
    );

    const overpopulation = game.village.getOverpopulation();
    if (overpopulation > 0) {
      lines.push(
        <React.Fragment key="overpopulation">
          {$I("village.happiness.overpopulation")}: -{overpopulation * 2}%
          <br />
        </React.Fragment>,
      );
    }
    return lines;
  };

  return (
    <WToolbarIconContainer getTooltip={getTooltip} className="happiness">
      <div
        className="happinessText"
        dangerouslySetInnerHTML={{
          __html: Math.floor(game.village.happiness * 100) + "%",
        }}
      />
    </WToolbarIconContainer>
  );
};

const WToolbarEnergy: React.FC<WToolbarIconsProps> = ({ game }) => {
  if (!game.science.get("electricity")?.researched) {
    return null;
  }

  const resPool = game.resPool;
  let className = "";
  if (resPool.energyProd < resPool.energyCons) {
    className = " warning";
  } else if (resPool.energyWinterProd < resPool.energyCons) {
    className = " warningWinter";
  }

  const getTooltip = () => {
    const energy = resPool.energyProd - resPool.energyCons;
    const delta = game.resPool.getEnergyDelta();
    const lines: React.ReactNode[] = [
      <React.Fragment key="prod">
        {$I("navbar.energy.prod.short")}{" "}
        <span className="energyProduction">
          {game.getDisplayValueExt(resPool.energyProd, true, false)}
          {$I("unit.watt")}
        </span>
        <br />
      </React.Fragment>,
      <React.Fragment key="cons">
        {$I("navbar.energy.cons.short")}{" "}
        <span className="energyConsumption">
          -{game.getDisplayValueExt(resPool.energyCons)}
          {$I("unit.watt")}
        </span>
      </React.Fragment>,
    ];
    if (energy < 0) {
      lines.push(
        <React.Fragment key="penalty">
          <br />
          <br />
          {$I("navbar.energy.penalty")}
          <span className="energyPenalty">
            -{Math.floor((1 - delta) * 100)}%
          </span>
        </React.Fragment>,
      );
    }
    return lines;
  };

  return (
    <WToolbarIconContainer
      getTooltip={getTooltip}
      className={"energy" + className}
    >
      <div
        className="energyText"
        dangerouslySetInnerHTML={{
          __html:
            game.getDisplayValueExt(resPool.energyProd - resPool.energyCons) +
            $I("unit.watt"),
        }}
      />
    </WToolbarIconContainer>
  );
};

const WToolbarPollution: React.FC<WToolbarIconsProps> = ({ game }) => {
  // The signature comparison runs in the render body, so setHighlighted here
  // is the documented derive-state-from-props pattern — safe because it is
  // conditional and terminating.
  const [highlighted, setHighlighted] = React.useState(false);
  const messageSignatureRef = React.useRef("");

  const getPollutionMod = () => {
    return (
      game.getDisplayValueExt(
        (game.bld.cathPollution / game.bld.getPollutionLevelBase()) * 100,
      ) + "ppm"
    );
  };

  // Branch outcomes the tooltip message is built from. The highlight fires
  // on changes to these; the live CO₂ row stays out because the ppm value
  // drifts every tick and would fire the diff on every render.
  const getMessageSignature = () => {
    const eqPol = game.bld.getEquilibriumPollution();
    const eqPolLvl = game.bld.getPollutionLevel(eqPol);
    const pollution = game.bld.cathPollution;
    const polLvl = game.bld.getPollutionLevel();
    const polLvlShow = game.bld.getPollutionLevel(pollution * 2);
    const warnLvl = game.bld.getPollutionLevel(pollution * 4);
    return [
      polLvl >= 4
        ? "level4+"
        : polLvlShow == 3 || polLvl == 3
          ? "level3"
          : polLvlShow == 2
            ? "level2"
            : polLvlShow == 1
              ? "level1"
              : "level0",
      warnLvl >= 1 &&
      warnLvl <= 4 &&
      warnLvl > polLvlShow &&
      warnLvl <= eqPolLvl
        ? "warn" + warnLvl
        : "no-warning",
      pollution * 1.5 < eqPol || eqPolLvl > polLvl
        ? "increasing"
        : pollution >= 0 &&
            game.bld.cathPollutionPerTick <= 0 &&
            eqPolLvl < polLvl
          ? "cleaning"
          : eqPolLvl == polLvl && eqPol > 0
            ? "equilibrium"
            : "pristine",
    ].join("|");
  };

  // Display path (hover) only, live CO₂ row included.
  const buildTooltipContent = (): React.ReactNode => {
    const segments: React.ReactNode[] = [];
    const eqPol = game.bld.getEquilibriumPollution();
    const eqPolLvl = game.bld.getPollutionLevel(eqPol);
    const pollution = game.bld.cathPollution;
    const polLvl = game.bld.getPollutionLevel();
    const polLvlShow = game.bld.getPollutionLevel(pollution * 2);
    if (polLvl >= 4) {
      segments.push(
        $I("pollution.level1"),
        <br key="1" />,
        $I("pollution.level2"),
        <br key="2" />,
        $I("pollution.level3", [game.villageTab.getVillageTitle()]),
        <br key="3" />,
        $I("pollution.level4"),
      );
    } else if (polLvlShow == 3 || polLvl == 3) {
      segments.push(
        $I("pollution.level1"),
        <br key="1" />,
        $I("pollution.level2"),
        <br key="2" />,
        $I("pollution.level3", [game.villageTab.getVillageTitle()]),
      );
    } else if (polLvlShow == 2) {
      segments.push(
        $I("pollution.level1"),
        <br key="1" />,
        $I("pollution.level2"),
      );
    } else if (polLvlShow == 1) {
      segments.push($I("pollution.level1"));
    } else {
      segments.push($I("pollution.level0"));
    }

    const warnLvl = game.bld.getPollutionLevel(pollution * 4);
    if (
      warnLvl >= 1 &&
      warnLvl <= 4 &&
      warnLvl > polLvlShow &&
      warnLvl <= eqPolLvl
    ) {
      segments.push(
        <br key="warn" />,
        $I("pollution.level" + warnLvl + ".warning"),
      );
    }
    if (pollution * 1.5 < eqPol || eqPolLvl > polLvl) {
      segments.push(<br key="trend" />, $I("pollution.increasing"));
    } else if (
      pollution >= 0 &&
      game.bld.cathPollutionPerTick <= 0 &&
      eqPolLvl < polLvl
    ) {
      segments.push(<br key="trend" />, $I("pollution.cleaning"));
    } else if (eqPolLvl == polLvl && eqPol > 0) {
      segments.push(<br key="trend" />, $I("pollution.equilibrium"));
    } else {
      segments.push(<br key="trend" />, $I("pollution.pristine"));
    }
    segments.push(
      <br key="co2" />,
      "CO₂: " +
        (game.science.get("ecology")?.researched
          ? getPollutionMod()
          : $I("pollution.unspecified")),
    );
    return segments;
  };

  // An empty previous signature means first sight, which does not highlight.
  const messageSignature = getMessageSignature();
  if (messageSignatureRef.current != messageSignature) {
    setHighlighted(messageSignatureRef.current != "");
    messageSignatureRef.current = messageSignature;
  }

  if (
    game.bld.cathPollution > 100000 ||
    game.science.get("ecology")?.researched
  ) {
    const viewedTooltip = () => {
      setHighlighted(false);
      return buildTooltipContent();
    };
    return (
      <WToolbarIconContainer
        getTooltip={viewedTooltip}
        className={clsx("pollutionIcon", highlighted && ["energy", "warning"])}
      >
        <div className="pollutionText">
          {game.science.get("ecology")?.researched ? getPollutionMod() : "\xa0"}
        </div>
      </WToolbarIconContainer>
    );
  }
  return null;
};

const WToolbarFPS: React.FC<WToolbarIconsProps> = ({ game }) => {
  if (!game.isLocalhost || game.isReadOnly()) {
    return null;
  }

  const getTooltip = () => {
    const fps = game.fps;
    return (
      " avg: " +
      fps.avg.toFixed() +
      " ms [" +
      fps.avg0.toFixed() +
      "." +
      fps.avg1.toFixed() +
      "." +
      fps.avg2.toFixed() +
      "." +
      fps.avg3.toFixed() +
      "." +
      fps.avg4.toFixed() +
      "] (Cl. to res.)"
    );
  };
  return (
    <WToolbarIconContainer getTooltip={getTooltip}>
      <div>{`fps: ${game.fps.ms} ms`}</div>
    </WToolbarIconContainer>
  );
};

const WBLS: React.FC<WToolbarIconsProps> = ({ game }) => {
  const sorrowRes = game.resPool.get("sorrow");
  const sorrow = sorrowRes.value;
  if (!sorrow) {
    return null;
  }

  const isMax = sorrowRes.value == sorrowRes.maxValue;
  const getTooltip = () => $I("resources.sorrow.full");
  return (
    <WToolbarIconContainer
      getTooltip={getTooltip}
      className={clsx("sorrow", isMax && "max")}
    >
      <div>{$I("resources.sorrow.short") + ": " + sorrow.toFixed() + "%"}</div>
    </WToolbarIconContainer>
  );
};

// TODO(shoftee): these tooltips embed game logic in the view — the components
// compute happiness/pollution/energy breakdowns from raw game internals, the
// reverse of the resource-row split where the game supplies computed values.
// The game should expose ready-made breakdowns and the components should only
// render that list. Same applies to WToolbarPollution's message-level
// selection and WToolbarHappiness's penalty/mitigation math.

export {
  WToolbarHappiness,
  WToolbarEnergy,
  WToolbarPollution,
  WToolbarFPS,
  WBLS,
};
