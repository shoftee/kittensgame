import clsx from "clsx";
import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WPanel from "../WPanel";
import WTooltipContent from "../WTooltipContent";
import WBiomeButton from "./WBiomeButton";
import WUpgradeHQButton from "./WUpgradeHQButton";

const WMapPanel: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const explorerRef = React.useRef<HTMLDivElement>(null);
  const visible =
    game.getFeatureFlag("VILLAGE_MAP") &&
    game.science.get("archery").researched;

  const map = game.village.map;
  map.updateSquadStats();
  const biome = map.currentBiome
    ? game.village.getBiome(map.currentBiome)
    : null;

  const unlockedMapCount = map.maps.filter((entry) => entry.unlocked).length;
  const currentMap = map.getMap(map.activeMapId);

  const efficiency = map.energy / map.getMaxEnergy();
  map.squad.efficiency = efficiency;

  const squadHp = map.squad.hp;
  const squadHpFlashed = (map.squad.prevHp ?? squadHp) > squadHp;
  if (squadHpFlashed) {
    map.squad.prevHp = squadHp;
  }
  const squadHpPct =
    (Math.max(0, Math.min(1, map.squad.hp / map.getMaxHP())) * 100).toFixed(0) +
    "%";

  const fauna =
    biome && biome.fauna && biome.fauna.length ? biome.fauna[0] : null;
  const faunaHpFlashed = Boolean(fauna && fauna.hp != fauna.prevHp);
  if (faunaHpFlashed && fauna) {
    fauna.prevHp = fauna.hp;
  }
  const faunaHpPct = fauna
    ? (
        Math.max(0, Math.min(1, fauna.hp / (fauna.maxHp || fauna.hp))) * 100
      ).toFixed(0) + "%"
    : "0%";

  let explorationText = "";
  if (biome) {
    const toLevel = map.toLevel(biome);
    const cp = biome.cp ?? 0;
    const cpRemaining = toLevel - cp;
    const cpPerTick = map.getCPPerTick(biome);
    const etaSeconds = cpRemaining / (cpPerTick * game.getTicksPerSecondUI());
    explorationText =
      "Currently exploring: [" +
      biome.title +
      "], " +
      ((cp / toLevel) * 100).toFixed(0) +
      "%" +
      ", ETA: " +
      game.toDisplaySeconds(etaSeconds);
  }

  const leader = game.village.leader;
  const progress = game.village.getCombatExpProgress(leader?.combatExp ?? 0);

  return (
    <WPanel manager={game.village} title="Map" visible={Boolean(visible)}>
      <div className="map-buttons">
        <WUpgradeHQButton />
      </div>
      {unlockedMapCount > 0 && currentMap ? (
        <div className="map-section">
          <div>Maps</div>
          <div>
            {"Current map: " + currentMap.name}
            <br />
            {currentMap.description}
          </div>
          <select
            value={map.activeMapId}
            onChange={(event) => {
              map.setMap(event.target.value);
              forceUpdate();
            }}
          >
            {map.maps
              .filter((entry) => entry.unlocked)
              .map((entry) => (
                <option key={entry.name} value={entry.name}>
                  {entry.title}
                </option>
              ))}
          </select>
        </div>
      ) : null}
      <div className="map-section">Biomes</div>
      <div className="explorer-team">Explorers: Supplies []</div>
      <div className="explorer-hud">
        <div className="explorer-stats" ref={explorerRef}>
          {"Explorers:"}
          <br />
          {"HP: "}
          <span className={clsx("hp", squadHpFlashed && "flash-red")}>
            {squadHp.toFixed(0)}
          </span>
          {"/" + map.getMaxHP().toFixed(0)}
          <div className="explorer-bar">
            <div
              className="explorer-bar-fill squad"
              style={{ width: squadHpPct }}
            />
          </div>
          <br />
          {"ATK: " +
            map.squad.atk.toFixed(0) +
            " | DEF: " +
            map.squad.def.toFixed(0) +
            " | AGI: " +
            map.squad.agi.toFixed(0) +
            " | STR: " +
            map.squad.str.toFixed(0)}
          <br />
          {"Stamina: " +
            map.energy.toFixed(0) +
            "/" +
            map.getMaxEnergy().toFixed(0) +
            " [eff:" +
            (efficiency * 100).toFixed() +
            "%]"}
        </div>
        <div className="fauna-stats">
          {fauna ? (
            <>
              {fauna.title + " lvl." + fauna.level}
              <br />
              {"HP: "}
              <span className={clsx("hp", faunaHpFlashed && "flash-red")}>
                {game.getDisplayValueExt(fauna.hp)}
              </span>
              {"/" + game.getDisplayValueExt(fauna.maxHp || fauna.hp)}
              <div className="explorer-bar">
                <div
                  className="explorer-bar-fill fauna"
                  style={{ width: faunaHpPct }}
                />
              </div>
              <br />
              {"ATK: " +
                fauna.atk.toFixed(0) +
                " | DEF: " +
                fauna.def.toFixed(0) +
                " | AGI: " +
                fauna.agi.toFixed(0) +
                " | STR: " +
                fauna.str.toFixed(0) +
                " | SPD: " +
                fauna.spd.toFixed(0)}
            </>
          ) : null}
        </div>
      </div>
      <div>
        <span>{$I("village.census.lbl.leader")}:</span>{" "}
        {leader ? (
          <>
            <span
              dangerouslySetInnerHTML={{
                __html: game.village.getStyledName(leader, true),
              }}
            />
            {", "}
            <span>Lvl</span>{" "}
            {game.village.getCombatLevel(leader.combatExp ?? 0)}
            {", Exp: " +
              game.getDisplayValueExt(progress.current) +
              "/" +
              game.getDisplayValueExt(progress.total)}
          </>
        ) : (
          $I("village.census.lbl.noLeader")
        )}
      </div>
      <div>{explorationText}</div>
      <a
        href="#"
        className={clsx(!biome && "hidden")}
        onClick={(event) => {
          event.preventDefault();
          map.currentBiome = null;
          forceUpdate();
        }}
      >
        [Cancel]
      </a>
      <div className="map-buttons">
        {map
          .getBiomes()
          .map(
            (biomeEntry) =>
              biomeEntry.unlocked && (
                <WBiomeButton key={biomeEntry.name} biome={biomeEntry} />
              ),
          )}
      </div>
      <WTooltipContent target={explorerRef} left={150}>
        {() => {
          const currentBiome = map.currentBiome
            ? game.village.getBiome(map.currentBiome)
            : null;
          if (
            !currentBiome ||
            !currentBiome.fauna ||
            !currentBiome.fauna.length
          ) {
            return "You are currently not in combat";
          }
          const faunaTarget = currentBiome.fauna[0];
          const hitRate = map.getHitRate(map.squad, faunaTarget);
          const dodgeRate = 100 - map.getHitRate(faunaTarget, map.squad);
          return (
            <>
              {"Hit chance: " + hitRate.toFixed(0) + "%"}
              <br />
              {"Dodge chance: " + dodgeRate.toFixed(0) + "%"}
            </>
          );
        }}
      </WTooltipContent>
    </WPanel>
  );
};

export default WMapPanel;
