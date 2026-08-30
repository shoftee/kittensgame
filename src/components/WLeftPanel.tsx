import * as React from "react";
import WResourceTable from "./WResourceTable";
import WPins from "./WPins";
import WCraftTable from "./WCraftTable";

interface WLeftPanelProps {
  game: typeof game;
}

declare global {
  interface Window {
    WLeftPanel: React.FC<WLeftPanelProps>;
  }
}

const WLeftPanel: React.FC<WLeftPanelProps> = ({ game: g }) => {
  const [, forceUpdate] = React.useReducer((x) => x + 1, 0);

  React.useEffect(() => {
    const handle = subscribe("ui/update", () => forceUpdate());
    return () => {
      unsubscribe(handle);
    };
  }, []);

  const getResources = (): GameResource[] => {
    const resPool: GameResource[] = [];
    resPool.push(...(g.resPool.resources as GameResource[]));
    resPool.push(...(g.resPool.getPseudoResources() as GameResource[]));
    return resPool;
  };

  const highlightedResources = g.getRequiredResources(g.selectedBuilding);

  const huntCost = 100 - g.getEffect("huntCatpowerDiscount");
  const catpower = g.resPool.get("manpower");
  const huntCount = Math.floor(catpower.value / huntCost);

  // archery is always present in the tech list; the lookup cannot miss.
  const canHunt =
    (g.resPool.get("paragon").value > 0 ||
      g.science.get("archery")!.researched) &&
    !g.challenges.isActive("pacifism") &&
    !g.isReadOnly();
  const showFastHunt = catpower.value >= huntCost;

  const map = g.village.map;
  // lastBiome can only name a biome reached by an expedition, so the
  // lookup cannot miss (getBiome has no null return path).
  const lastBiomeName = map.lastBiome
    ? g.village.getBiome(map.lastBiome)!.title
    : "";
  const canExplore =
    map.lastBiome &&
    !map.currentBiome &&
    map.squad.hp >= map.getMaxHP() &&
    !g.isReadOnly();

  const canSacrifice =
    g.religion.getHasUnlockedUnicornSacrifice() && !g.isReadOnly();
  const maxAvailableSacrifices = g.religion.getAvailableUnicornSacrifices();

  let showAdvisor = false;
  if (g.bld.get("field").on > 0) {
    const calendar = g.calendar;
    const winterDays =
      calendar.daysPerSeason -
      (calendar.getCurSeason().name === "winter" ? calendar.day : 0);
    const catnipPerTick = g.winterCatnipPerTick;
    showAdvisor =
      g.resPool.get("catnip").value +
        winterDays * catnipPerTick * calendar.ticksPerDay <=
      0;
  }

  return (
    <div>
      <WResourceTable
        resources={getResources()}
        highlightedResources={highlightedResources}
      />

      <div
        id="advisorsContainer"
        style={{ paddingTop: "10px", display: showAdvisor ? "block" : "none" }}
      >
        {$I("general.food.advisor.text")}
      </div>

      <div
        id="fastHuntContainer"
        className="pin-link"
        style={{
          display: canHunt ? "block" : "none",
          visibility: showFastHunt ? "visible" : "hidden",
        }}
      >
        <a href="#" onClick={(e) => g.huntAll(e.nativeEvent)}>
          {$I("left.hunt")} (
          <span id="fastHuntContainerCount" className="pin-link-quantity">
            {g.getDisplayValueExt(huntCount, false, false, 0)}{" "}
            {huntCount === 1 ? $I("left.hunt.time") : $I("left.hunt.times")}
          </span>
          )
        </a>
      </div>

      <div
        id="fastExploreContainer"
        className="pin-link"
        style={{ display: canExplore ? "block" : "none" }}
      >
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            const m = g.village.map;
            if (m.lastBiome && m.squad.hp >= m.getMaxHP()) {
              m.currentBiome = m.lastBiome;
            }
          }}
        >
          {$I("left.explore", [lastBiomeName])}
        </a>
      </div>

      <div
        id="fastSacrificeContainer"
        className="pin-link sidebar-section"
        style={{
          display: canSacrifice ? "block" : "none",
          visibility: maxAvailableSacrifices >= 1 ? "visible" : "hidden",
        }}
      >
        <a href="#" onClick={(e) => g.sacrificeAllUnicorns(e.nativeEvent)}>
          {$I("left.sacrifice")} (
          <span id="fastSacrificeContainerCount" className="pin-link-quantity">
            {g.getDisplayValueExt(maxAvailableSacrifices, false, false, 0)}{" "}
            {maxAvailableSacrifices === 1
              ? $I("left.hunt.time")
              : $I("left.hunt.times")}
          </span>
          )
        </a>
      </div>

      <div
        id="fastPraiseContainer"
        className="pin-link sidebar-section"
        style={{
          display: g.isReadOnly() ? "none" : "block",
          visibility: "hidden",
        }}
      >
        <a href="#" onClick={(e) => g.praise(e.nativeEvent)}>
          {$I("left.praise")}
        </a>
      </div>

      {!g.isReadOnly() && <WPins game={g} />}
      <WCraftTable
        resources={g.resPool.resources}
        highlightedResources={highlightedResources}
      />
    </div>
  );
};

window.WLeftPanel = WLeftPanel;

export default WLeftPanel;
