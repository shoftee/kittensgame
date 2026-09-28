import * as React from "react";

import WFastLink from "./WFastLink";

declare global {
  interface Window {
    WFastHunt: React.FC;
  }
}

const WFastHunt: React.FC = () => {
  const huntCost = 100 - game.getEffect("huntCatpowerDiscount");
  const catpower = game.resPool.get("manpower");
  const huntCount = Math.floor(catpower.value / huntCost);

  // archery is always present in the tech list; the lookup cannot miss.
  const display =
    (game.resPool.get("paragon").value > 0 ||
      game.science.get("archery")!.researched) &&
    !game.challenges.isActive("pacifism") &&
    !game.isReadOnly();

  return (
    <WFastLink
      id="fastHuntContainer"
      label={$I("left.hunt")}
      display={display}
      visible={catpower.value >= huntCost}
      count={huntCount}
      onClick={(e) => game.huntAll(e.nativeEvent)}
    />
  );
};

window.WFastHunt = WFastHunt;

export default WFastHunt;
