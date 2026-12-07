import * as React from "react";

import { ForceUpdateProvider } from "./ForceUpdateContext";
import { useUiUpdate } from "./hooks";
import WSpaceGroundControlPanel from "./WSpaceGroundControlPanel";
import WSpacePlanetPanel from "./WSpacePlanetPanel";
import WSpaceRorschachPanel from "./WSpaceRorschachPanel";

const WSpaceTab: React.FC = () => {
  const forceUpdate = useUiUpdate(() => game.ui.activeTabId === "Space");

  return (
    <ForceUpdateProvider forceUpdate={forceUpdate}>
      <div style={{ float: "right" }}>
        <input
          id="toggleResearched"
          type="checkbox"
          checked={Boolean(game.space.hideResearched)}
          onChange={() => {
            game.space.hideResearched = !game.space.hideResearched;
            forceUpdate();
          }}
        />
        <label htmlFor="toggleResearched">
          {$I("space.tab.hide.complete.missions")}
        </label>
      </div>
      <div style={{ height: "20px" }} />
      <WSpaceGroundControlPanel />
      <WSpaceRorschachPanel />
      {game.space.planets
        .filter((planet) => planet.unlocked)
        .map((planet) => (
          <WSpacePlanetPanel key={planet.name} planet={planet} />
        ))}
    </ForceUpdateProvider>
  );
};

declare global {
  interface Window {
    WSpaceTab: typeof WSpaceTab;
  }
}

window.WSpaceTab = WSpaceTab;

export default WSpaceTab;
