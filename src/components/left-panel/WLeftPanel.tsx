import * as React from "react";

import { usePerMount, useUiUpdate } from "../hooks";
import { SacrificeUnicornBtnController } from "../religion/SacrificeUnicornBtnController";
import WResourceTable from "./WResourceTable";
import WPins from "./WPins";
import WCraftTable from "./WCraftTable";

declare global {
  interface Window {
    WLeftPanel: React.FC;
  }
}

const WLeftPanel: React.FC = () => {
  useUiUpdate();

  const getResources = (): GameResource[] => {
    const resPool: GameResource[] = [];
    resPool.push(...(game.resPool.resources as GameResource[]));
    resPool.push(...(game.resPool.getPseudoResources() as GameResource[]));
    return resPool;
  };

  const highlightedResources = game.getRequiredResources(game.selectedBuilding);

  const huntCost = 100 - game.getEffect("huntCatpowerDiscount");
  const catpower = game.resPool.get("manpower");
  const huntCount = Math.floor(catpower.value / huntCost);

  // archery is always present in the tech list; the lookup cannot miss.
  const canHunt =
    (game.resPool.get("paragon").value > 0 ||
      game.science.get("archery")!.researched) &&
    !game.challenges.isActive("pacifism") &&
    !game.isReadOnly();
  const showFastHunt = catpower.value >= huntCost;

  const map = game.village.map;
  // lastBiome can only name a biome reached by an expedition, so the
  // lookup cannot miss (getBiome has no null return path).
  const lastBiomeName = map.lastBiome
    ? game.village.getBiome(map.lastBiome)!.title
    : "";
  const canExplore =
    map.lastBiome &&
    !map.currentBiome &&
    map.squad.hp >= map.getMaxHP() &&
    !game.isReadOnly();

  const canSacrifice =
    game.religion.getHasUnlockedUnicornSacrifice() && !game.isReadOnly();
  const unicornController = usePerMount(
    () => new SacrificeUnicornBtnController(game),
  );
  const unicornModel = unicornController.fetchModel({});
  const maxAvailableSacrifices = canSacrifice
    ? unicornController.getCanAfford(unicornModel)
    : 0;

  let showAdvisor = false;
  if (game.bld.get("field").on > 0) {
    const calendar = game.calendar;
    const winterDays =
      calendar.daysPerSeason -
      (calendar.getCurSeason().name === "winter" ? calendar.day : 0);
    const catnipPerTick = game.winterCatnipPerTick;
    showAdvisor =
      game.resPool.get("catnip").value +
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
        <a href="#" onClick={(e) => game.huntAll(e.nativeEvent)}>
          {$I("left.hunt")} (
          <span id="fastHuntContainerCount" className="pin-link-quantity">
            {game.getDisplayValueExt(huntCount, false, false, 0)}{" "}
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
            const m = game.village.map;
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
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            unicornController.transform(unicornModel, 1 /*all*/);
          }}
        >
          {$I("left.sacrifice")} (
          <span id="fastSacrificeContainerCount" className="pin-link-quantity">
            {game.getDisplayValueExt(maxAvailableSacrifices, false, false, 0)}{" "}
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
          display: game.isReadOnly() ? "none" : "block",
          visibility: "hidden",
        }}
      >
        <a href="#" onClick={(e) => game.praise(e.nativeEvent)}>
          {$I("left.praise")}
        </a>
      </div>

      {!game.isReadOnly() && <WPins game={game} />}
      <WCraftTable
        resources={game.resPool.resources}
        highlightedResources={highlightedResources}
      />
    </div>
  );
};

window.WLeftPanel = WLeftPanel;

export default WLeftPanel;
