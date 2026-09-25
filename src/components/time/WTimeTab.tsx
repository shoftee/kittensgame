import * as React from "react";

import { useUiUpdate } from "../hooks";
import WChronoforgePanel from "./WChronoforgePanel";
import WAccelerationPanel from "./WAccelerationPanel";
import WResetPanel from "./WResetPanel";
import WVoidSpacePanel from "./WVoidSpacePanel";

const WTimeTab: React.FC = () => {
  useUiUpdate(() => game.ui.activeTabId === "Time");

  return (
    <>
      <WAccelerationPanel />
      <WResetPanel />
      <WChronoforgePanel />
      <WVoidSpacePanel />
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
