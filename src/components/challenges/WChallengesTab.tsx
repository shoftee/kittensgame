import * as React from "react";

import { useUiUpdate } from "../hooks";
import WChallengesPanel from "./WChallengesPanel";
import WEffectsPanel from "./WEffectsPanel";
import WReservesPanel from "./WReservesPanel";

const WChallengesTab: React.FC = () => {
  useUiUpdate(() => game.ui.activeTabId === "Challenges");

  return (
    <>
      <WChallengesPanel />
      <WReservesPanel />
      <div style={{ marginBottom: "15px" }} />
      <WEffectsPanel />
    </>
  );
};

declare global {
  interface Window {
    WChallengesTab: typeof WChallengesTab;
  }
}

window.WChallengesTab = WChallengesTab;

export default WChallengesTab;
