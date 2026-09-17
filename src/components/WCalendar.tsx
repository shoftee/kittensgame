import clsx from "clsx";
import * as React from "react";

import { useUiUpdate } from "./hooks";
import WTooltipContent from "./WTooltipContent";

const CALENDAR_YEAR_DISPLAY_THRESHOLD = 100000;

type Cycle = GamePage["calendar"]["cycles"][number];

const WCalendar: React.FC = () => {
  const forceUpdate = useUiUpdate();

  const calendarSignRef = React.useRef<HTMLSpanElement>(null);
  const calendarDivRef = React.useRef<HTMLSpanElement>(null);

  const calendar = game.calendar;
  const hasCalendarTech = game.science.get("calendar").researched;
  const hasObserveButton = calendar.observeRemainingTime > 0;

  // The title mirror is tech-gated, like the year line was in the classic UI.
  React.useLayoutEffect(() => {
    if (!hasCalendarTech) {
      return;
    }
    document.title =
      $I("navbar.title") +
      " - " +
      $I("calendar.year.full", [
        game.getDisplayValueExt(calendar.year),
        calendar.getCurSeasonTitle(),
        Math.floor(calendar.day),
      ]);
    if (game.ironWill && hasObserveButton) {
      document.title = "[EVENT!]" + document.title;
    }
  });

  const cycle = calendar.cycles[calendar.cycle];
  const showSign = Boolean(
    cycle && game.science.get("astronomy").researched && hasCalendarTech,
  );

  return (
    <>
      <span
        id="calendarSign"
        ref={calendarSignRef}
        className={clsx(showSign && `cycle-year-${calendar.cycleYear}`)}
      >
        {showSign ? cycle.uglyph + " " : ""}
      </span>
      <span id="calendarDiv" ref={calendarDivRef}>
        {buildYearLine(game, hasCalendarTech)}
      </span>
      <div id="observeButton">
        {hasObserveButton && (
          <input
            id="observeBtn"
            type="button"
            value={$I("navbar.observe")}
            onClick={() => {
              calendar.observeHandler();
              forceUpdate();
            }}
          />
        )}
      </div>
      <WTooltipContent target={calendarSignRef} left={60}>
        {buildSignTooltip(game, cycle)}
      </WTooltipContent>
      <WTooltipContent target={calendarDivRef} left={200}>
        {buildYearTooltip(game)}
      </WTooltipContent>
    </>
  );
};

const requireSlot = (id: string): HTMLElement => {
  const slot = document.getElementById(id);
  if (!slot) {
    throw new Error(`missing mount point #${id}`);
  }
  return slot;
};

function buildYearLine(game: GamePage, hasCalendarTech: boolean): string {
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

const WCycleEffectRow: React.FC<{ title: string; mod: string }> = ({
  title,
  mod,
}) => (
  <div className="cycle-effect-row">
    <span className="cycle-effect-name">{title + ":"}</span>
    <span className="cycle-effect-mod">{mod}</span>
  </div>
);

function formatEffectMod(effect: number): string {
  let mod = effect > 1 ? "+" : "";
  mod += ((effect - 1) * 100).toFixed(0) + "%";
  return mod;
}

function buildYearTooltip(game: GamePage): TooltipPayload {
  const calendar = game.calendar;
  return (
    <>
      {calendar.year > CALENDAR_YEAR_DISPLAY_THRESHOLD && (
        <p className="m0">
          {$I("calendar.year.tooltip")} {calendar.year.toLocaleString()}
        </p>
      )}
      {game.science.get("paradoxalKnowledge").researched && (
        <p className="m0">
          {$I("calendar.trueYear")} {buildTrueYearDisplay(calendar.trueYear())}
        </p>
      )}
    </>
  );
}

function buildTrueYearDisplay(trueYear: number): string | number {
  if (trueYear > CALENDAR_YEAR_DISPLAY_THRESHOLD) {
    return trueYear.toLocaleString();
  }
  return trueYear;
}

function buildSignTooltip(game: GamePage, cycle: Cycle): TooltipPayload {
  if (!cycle) {
    return "";
  }

  const calendar = game.calendar;
  const hasNumerology = game.prestige.getPerk("numerology").researched;

  return (
    <div className="button_tooltip">
      <div className={clsx("cycle-title", hasNumerology && "with-effects")}>
        {cycle.title +
          " (" +
          $I("calendar.year") +
          " " +
          calendar.cycleYear +
          ")"}
      </div>
      {hasNumerology && (
        <>
          <div className="cycle-effects-title">
            {$I("cycle.effects.title") + ":"}
          </div>
          {Object.entries(cycle.effects).map(([effect, mod]) => (
            <WCycleEffectRow
              key={effect}
              title={game.getEffectMeta(effect).title ?? ""}
              mod={formatEffectMod(mod)}
            />
          ))}
        </>
      )}
      {game.prestige.getPerk("numeromancy").researched &&
        calendar.festivalDays > 0 && (
          <>
            <div className="cycle-effects-title">
              {$I("cycle.effects.festival.title")}
            </div>
            {Object.entries(cycle.festivalEffects).map(([effect, mod]) => (
              <WCycleEffectRow
                key={effect + "-festival"}
                title={game.getEffectMeta(effect).title ?? ""}
                mod={formatEffectMod(mod)}
              />
            ))}
          </>
        )}
    </div>
  );
}

declare global {
  interface Window {
    WCalendar: typeof WCalendar;
  }
}

window.WCalendar = WCalendar;

export default WCalendar;
