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
export default WTimeTab;
