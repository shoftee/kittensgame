import * as React from "react";
import clsx from "clsx";

import useUiUpdate from "./useUiUpdate";

declare global {
  interface Window {
    WTabBar: React.FC;
  }
}

const TRAIT_TABS: Record<string, string> = {
  engineer: "Workshop",
  metallurgist: "Workshop",
  chemist: "Workshop",
  merchant: "Trade",
  manager: "Village",
  scientist: "Science",
  wise: "Religion",
};

const WTabBar: React.FC = () => {
  useUiUpdate(undefined, "ui/refreshTabNames");

  const leader = game.village.leader;
  const visibleTabs = game.tabs.filter((tab) => tab.visible);

  return (
    <div className="tabsContainer">
      {visibleTabs.map((tab, i) => {
        const active = tab.tabId === game.ui.activeTabId;
        const trait =
          leader && TRAIT_TABS[leader.trait.name] === tab.tabId
            ? leader.trait.name
            : null;
        return (
          <React.Fragment key={tab.tabId ?? i}>
            <a
              href="#"
              className={clsx(
                "tab",
                tab.tabId,
                active && "activeTab",
                trait && ["traitLeaderBonus", trait],
              )}
              style={{ whiteSpace: "nowrap" }}
              ref={(el) => {
                tab.domNode = el;
              }}
              onClick={() => game.ui.switchTab(tab)}
              dangerouslySetInnerHTML={{ __html: tab.tabName ?? "" }}
            />
            {i < visibleTabs.length - 1 && <span> | </span>}
          </React.Fragment>
        );
      })}
    </div>
  );
};

window.WTabBar = WTabBar;

export default WTabBar;
