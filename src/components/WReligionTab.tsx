import * as React from "react";

import { ForceUpdateProvider } from "./ForceUpdateContext";
import { useUiUpdate } from "./hooks";
import WReligionCryptotheologyPanel from "./WReligionCryptotheologyPanel";
import WReligionOrderOfTheSunPanel from "./WReligionOrderOfTheSunPanel";
import WReligionPactsPanel from "./WReligionPactsPanel";
import WReligionZigguratPanel from "./WReligionZigguratPanel";

const WReligionTab: React.FC = () => {
  const forceUpdate = useUiUpdate(() => game.ui.activeTabId === "Religion");

  return (
    <ForceUpdateProvider forceUpdate={forceUpdate}>
      <WReligionZigguratPanel />
      <WReligionOrderOfTheSunPanel />
      <WReligionCryptotheologyPanel />
      <WReligionPactsPanel />
    </ForceUpdateProvider>
  );
};

declare global {
  interface Window {
    WReligionTab: typeof WReligionTab;
  }
}

window.WReligionTab = WReligionTab;

export default WReligionTab;
