import * as React from "react";

import { ForceUpdateProvider } from "../ForceUpdateContext";
import { useUiUpdate } from "../hooks";
import WCraftPanel from "./WCraftPanel";
import WUpgradesPanel from "./WUpgradesPanel";
import WZebraUpgradesPanel from "./WZebraUpgradesPanel";

const WWorkshopTab: React.FC = () => {
  const forceUpdate = useUiUpdate(() => game.ui.activeTabId === "Workshop");

  return (
    <ForceUpdateProvider forceUpdate={forceUpdate}>
      <div style={{ float: "left" }}>
        <span>
          {$I("workshop.craft.effectiveness", [
            game.getDisplayValueExt(
              100 * game.getCraftRatio(),
              false,
              false,
              0,
            ),
          ])}
        </span>
      </div>
      <div style={{ height: "20px" }}>
        <div style={{ float: "right" }}>
          <input
            id="toggleResearched"
            type="checkbox"
            checked={game.workshop.hideResearched}
            onChange={() => {
              game.workshop.hideResearched = !game.workshop.hideResearched;
              forceUpdate();
            }}
          />
          <label htmlFor="toggleResearched">
            {$I("workshop.toggleResearched.label")}
          </label>
        </div>
      </div>
      <WUpgradesPanel />
      <WCraftPanel />
      <WZebraUpgradesPanel />
    </ForceUpdateProvider>
  );
};

declare global {
  interface Window {
    WWorkshopTab: typeof WWorkshopTab;
  }
}

window.WWorkshopTab = WWorkshopTab;

export default WWorkshopTab;
