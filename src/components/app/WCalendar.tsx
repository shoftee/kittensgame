import * as React from "react";

import { useUiUpdate } from "../hooks";
import WCalendarSign from "./WCalendarSign";
import WCalendarYear from "./WCalendarYear";

const WCalendar: React.FC = () => {
  const forceUpdate = useUiUpdate();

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

  return (
    <>
      <WCalendarSign />
      <WCalendarYear />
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
    </>
  );
};

declare global {
  interface Window {
    WCalendar: typeof WCalendar;
  }
}

window.WCalendar = WCalendar;

export default WCalendar;
