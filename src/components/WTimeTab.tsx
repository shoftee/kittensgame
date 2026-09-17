import * as React from "react";

import { useUiUpdate } from "./hooks";
import WTimeChronoforgePanel from "./WTimeChronoforgePanel";
import WTimeControlPanel from "./WTimeControlPanel";
import WTimeResetPanel from "./WTimeResetPanel";
import WTimeVoidSpacePanel from "./WTimeVoidSpacePanel";

const WTimeTab: React.FC = () => {
  useUiUpdate(() => game.ui.activeTabId === "Time");

  return (
    <>
      <WTimeControlPanel />
      <WTimeResetPanel />
      <WTimeChronoforgePanel />
      <WTimeVoidSpacePanel />
    </>
  );
};

declare global {
  interface Window {
    WTimeTab: typeof WTimeTab;
  }
}

window.WTimeTab = WTimeTab;

export default WTimeTab;
