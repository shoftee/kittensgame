import * as React from "react";

import WTooltipContent from "../WTooltipContent";

const CALENDAR_YEAR_DISPLAY_THRESHOLD = 100000;

function buildYearLine(hasCalendarTech: boolean): string {
  const calendar = game.calendar;
  const seasonTitle = calendar.getCurSeasonTitle();
  if (!hasCalendarTech) {
    return seasonTitle;
  }

  let seasonTitleWithMod;
  if (calendar.weather) {
    const weatherTitle = $I("calendar.weather." + calendar.weather);
    seasonTitleWithMod = `${seasonTitle} (${weatherTitle})`;
  } else {
    seasonTitleWithMod = seasonTitle;
  }

  let displayYear;
  if (calendar.year > CALENDAR_YEAR_DISPLAY_THRESHOLD) {
    displayYear = game.getDisplayValueExt(calendar.year, false, false, 0);
  } else {
    displayYear = calendar.year.toLocaleString();
  }

  return $I("calendar.year.full", [
    displayYear,
    seasonTitleWithMod,
    Math.floor(calendar.day),
  ]);
}

function buildYearTooltip(): TooltipPayload {
  const calendar = game.calendar;
  const showFullYear = calendar.year > CALENDAR_YEAR_DISPLAY_THRESHOLD;
  const showTrueYear = game.science.get("paradoxalKnowledge").researched;
  if (!showFullYear && !showTrueYear) {
    return null;
  }
  return (
    <>
      {showFullYear && (
        <p className="m0">
          {$I("calendar.year.tooltip")} {calendar.year.toLocaleString()}
        </p>
      )}
      {showTrueYear && (
        <p className="m0">
          {$I("calendar.trueYear")} {buildTrueYearDisplay(calendar.trueYear())}
        </p>
      )}
    </>
  );
}

function buildTrueYearDisplay(trueYear: number): string | number {
  const truncated = Math.trunc(trueYear);
  if (truncated > CALENDAR_YEAR_DISPLAY_THRESHOLD) {
    return truncated.toLocaleString();
  }
  return truncated;
}

const WCalendarYear: React.FC = () => {
  const yearRef = React.useRef<HTMLSpanElement>(null);
  const hasCalendarTech = game.science.get("calendar").researched;

  return (
    <>
      <span id="calendarDiv" ref={yearRef}>
        {buildYearLine(hasCalendarTech)}
      </span>
      <WTooltipContent target={yearRef} left={200}>
        {buildYearTooltip()}
      </WTooltipContent>
    </>
  );
};

export default WCalendarYear;
