import clsx from "clsx";
import * as React from "react";

import WTooltipContent from "../WTooltipContent";

type Cycle = GamePage["calendar"]["cycles"][number];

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

function buildSignTooltip(cycle: Cycle): TooltipPayload {
  if (!cycle) {
    return null;
  }

  const calendar = game.calendar;
  const hasNumerology = game.prestige.getPerk("numerology")?.researched;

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
      {game.prestige.getPerk("numeromancy")?.researched &&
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

const WCalendarSign: React.FC = () => {
  const signRef = React.useRef<HTMLSpanElement>(null);

  const calendar = game.calendar;
  const cycle = calendar.cycles[calendar.cycle];
  const showSign = Boolean(
    cycle &&
    game.science.get("astronomy").researched &&
    game.science.get("calendar").researched,
  );

  return (
    <>
      <span
        id="calendarSign"
        ref={signRef}
        className={clsx(showSign && `cycle-year-${calendar.cycleYear}`)}
      >
        {showSign ? cycle.uglyph + " " : ""}
      </span>
      <WTooltipContent target={signRef} left={60}>
        {buildSignTooltip(cycle)}
      </WTooltipContent>
    </>
  );
};

export default WCalendarSign;
