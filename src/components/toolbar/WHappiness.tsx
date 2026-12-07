import * as React from "react";

import WIconContainer from "./WIconContainer";

const WHappiness: React.FC = () => {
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
    <WIconContainer getTooltip={getTooltip} className="happiness">
      <div
        className="happinessText"
        dangerouslySetInnerHTML={{
          __html: Math.floor(game.village.happiness * 100) + "%",
        }}
      />
    </WIconContainer>
  );
};

export default WHappiness;
