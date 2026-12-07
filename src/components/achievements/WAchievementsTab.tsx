import * as React from "react";

import { useUiUpdate } from "../hooks";
import WAchievementsPanel from "./WAchievementsPanel";
import WBadgesPanel from "./WBadgesPanel";

const WAchievementsTab: React.FC = () => {
  useUiUpdate(() => game.ui.activeTabId === "Achievements");

  return (
    <>
      <WAchievementsPanel />
      <WBadgesPanel />
    </>
  );
};

declare global {
  interface Window {
    WAchievementsTab: typeof WAchievementsTab;
  }
}

window.WAchievementsTab = WAchievementsTab;

export default WAchievementsTab;
