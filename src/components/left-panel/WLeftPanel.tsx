import * as React from "react";

import { useUiUpdate } from "../hooks";
import WFastExplore from "./WFastExplore";
import WFastHunt from "./WFastHunt";
import WFastPraise from "./WFastPraise";
import WFastSacrifice from "./WFastSacrifice";
import WFoodAdvisor from "./WFoodAdvisor";
import WPins from "./WPins";
import WCraftTable from "./WCraftTable";
import WResourceTable from "./WResourceTable";

declare global {
  interface Window {
    WLeftPanel: React.FC;
  }
}

const WLeftPanel: React.FC = () => {
  useUiUpdate();

  return (
    <div>
      <WResourceTable />

      <WFoodAdvisor />
      <WFastHunt />
      <WFastExplore />
      <WFastSacrifice />
      <WFastPraise />

      <WPins />
      <WCraftTable />
    </div>
  );
};

window.WLeftPanel = WLeftPanel;

export default WLeftPanel;
