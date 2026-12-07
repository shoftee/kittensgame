import * as React from "react";

import { ForceUpdateProvider } from "../ForceUpdateContext";
import { useUiUpdate } from "../hooks";
import WCensusPanel from "./WCensusPanel";
import WJobsPanel from "./WJobsPanel";
import WManagementPanel from "./WManagementPanel";
import WMapPanel from "./WMapPanel";

const WVillageTab: React.FC = () => {
  const forceUpdate = useUiUpdate(() => game.ui.activeTabId === "Village");

  return (
    <ForceUpdateProvider forceUpdate={forceUpdate}>
      <WJobsPanel />
      <WMapPanel />
      <WManagementPanel />
      <WCensusPanel />
    </ForceUpdateProvider>
  );
};

declare global {
  interface Window {
    WVillageTab: typeof WVillageTab;
  }
}

window.WVillageTab = WVillageTab;

export default WVillageTab;
