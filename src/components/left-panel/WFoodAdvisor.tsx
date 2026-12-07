import * as React from "react";
import clsx from "clsx";

declare global {
  interface Window {
    WFoodAdvisor: React.FC;
  }
}

const WFoodAdvisor: React.FC = () => {
  let show = false;
  if ((game.bld.get("field")?.on ?? 0) > 0) {
    const calendar = game.calendar;
    const winterDays =
      calendar.daysPerSeason -
      (calendar.getCurSeason().name === "winter" ? calendar.day : 0);
    const catnipPerTick = game.winterCatnipPerTick;
    show =
      game.resPool.get("catnip").value +
        winterDays * catnipPerTick * calendar.ticksPerDay <=
      0;
  }

  return (
    <div
      id="advisorsContainer"
      className={clsx(!show && "hidden")}
      style={{ paddingTop: "10px" }}
    >
      {$I("general.food.advisor.text")}
    </div>
  );
};

window.WFoodAdvisor = WFoodAdvisor;

export default WFoodAdvisor;
