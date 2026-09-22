import * as React from "react";

import { ForceUpdateProvider } from "./ForceUpdateContext";
import { useUiUpdate } from "./hooks";
import WVillageCensusPanel from "./WVillageCensusPanel";
import WVillageJobsPanel from "./WVillageJobsPanel";
import WVillageManagementPanel from "./WVillageManagementPanel";
import WVillageMapPanel from "./WVillageMapPanel";

const WVillageTab: React.FC = () => {
  const forceUpdate = useUiUpdate(() => game.ui.activeTabId === "Village");

  return (
    <ForceUpdateProvider forceUpdate={forceUpdate}>
      <WVillageJobsPanel />
      <WVillageMapPanel />
      <WVillageManagementPanel />
      <WVillageCensusPanel />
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
