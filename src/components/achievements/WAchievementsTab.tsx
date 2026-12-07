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
export default WAchievementsTab;
