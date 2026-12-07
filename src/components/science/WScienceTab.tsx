import * as React from "react";

import { ForceUpdateProvider } from "../ForceUpdateContext";
import { useUiUpdate } from "../hooks";
import WMetaphysicsPanel from "./WMetaphysicsPanel";
import WPolicyPanel from "./WPolicyPanel";
import WTechsPanel from "./WTechsPanel";

const WScienceTab: React.FC = () => {
  const forceUpdate = useUiUpdate(() => game.ui.activeTabId === "Science");

  return (
    <ForceUpdateProvider forceUpdate={forceUpdate}>
      <WTechsPanel />
      <WPolicyPanel />
      <WMetaphysicsPanel />
      {game.detailedPollutionInfo && (
        <span
          style={{ display: "inline-block", marginBottom: "20px" }}
          dangerouslySetInnerHTML={{
            __html: game.bld.getDetailedPollutionInfo(),
          }}
        />
      )}
    </ForceUpdateProvider>
  );
};

declare global {
  interface Window {
    WScienceTab: typeof WScienceTab;
  }
}

window.WScienceTab = WScienceTab;

export default WScienceTab;
