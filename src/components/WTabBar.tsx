import * as React from "react";

import useUiUpdate from "./useUiUpdate";
import WTabLink from "./WTabLink";

declare global {
  interface Window {
    WTabBar: React.FC;
  }
}

const WTabBar: React.FC = () => {
  useUiUpdate(undefined, "ui/refreshTabNames");

  const visibleTabs = game.tabs.filter((tab) => tab.visible);

  return (
    <div className="tabsContainer">
      {visibleTabs.flatMap((tab, i) => [
        i > 0 && <span key={`sep-${i}`}> | </span>,
        <WTabLink key={tab.tabId ?? i} tab={tab} />,
      ])}
    </div>
  );
};

window.WTabBar = WTabBar;

export default WTabBar;
