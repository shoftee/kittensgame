import * as React from "react";

import { ForceUpdateProvider } from "../ForceUpdateContext";
import { useUiUpdate } from "../hooks";
import WCryptotheologyPanel from "./WCryptotheologyPanel";
import WOrderOfTheSunPanel from "./WOrderOfTheSunPanel";
import WPactsPanel from "./WPactsPanel";
import WZigguratPanel from "./WZigguratPanel";

const WReligionTab: React.FC = () => {
  const forceUpdate = useUiUpdate(() => game.ui.activeTabId === "Religion");

  return (
    <ForceUpdateProvider forceUpdate={forceUpdate}>
      <WZigguratPanel />
      <WOrderOfTheSunPanel />
      <WCryptotheologyPanel />
      <WPactsPanel />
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
