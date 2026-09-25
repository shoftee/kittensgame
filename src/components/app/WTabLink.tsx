import * as React from "react";
import clsx from "clsx";

declare global {
  interface Window {
    WTabLink: React.FC<{ tab: TabView }>;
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

const genericWarning = (text: string) => (
  <span className="genericWarning">{text}</span>
);

const freeBadge = (name: string, free: number) =>
  free > 0 ? (
    <>
      {name}{" "}
      {genericWarning(
        "(" + game.getDisplayValueExt(free, false, false, 0) + ")",
      )}
    </>
  ) : (
    name
  );

const VillageLinkLabel: React.FC = () =>
  freeBadge(game.villageTab.getVillageTitle(), game.village.getFreeKittens());

const WorkshopLinkLabel: React.FC = () =>
  freeBadge($I("tab.name.workshop"), game.village.getFreeEngineers());

const TradeLinkLabel: React.FC = () => (
  <>
    {$I("tab.name.trade")}
    {game.diplomacy.get("leviathans")?.unlocked && genericWarning("(!)")}
  </>
);

const SPECIAL_LINKS: Record<string, React.FC> = {
  Village: VillageLinkLabel,
  Workshop: WorkshopLinkLabel,
  Trade: TradeLinkLabel,
};

const WTabLink: React.FC<{ tab: TabView }> = ({ tab }) => {
  const active = tab.tabId === game.ui.activeTabId;
  const leader = game.village.leader;
  const trait =
    leader && TRAIT_TABS[leader.trait.name] === tab.tabId
      ? leader.trait.name
      : null;
  const Special = tab.tabId ? SPECIAL_LINKS[tab.tabId] : undefined;

  return (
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
    >
      {Special ? <Special /> : tab.tabName}
    </a>
  );
};

window.WTabLink = WTabLink;

export default WTabLink;
