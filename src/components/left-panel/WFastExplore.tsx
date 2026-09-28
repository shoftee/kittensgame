import * as React from "react";

import WFastLink from "./WFastLink";

declare global {
  interface Window {
    WFastExplore: React.FC;
  }
}

const WFastExplore: React.FC = () => {
  const map = game.village.map;
  // lastBiome can only name a biome reached by an expedition, so the
  // lookup cannot miss (getBiome has no null return path).
  const lastBiomeName = map.lastBiome
    ? game.village.getBiome(map.lastBiome)!.title
    : "";

  return (
    <WFastLink
      id="fastExploreContainer"
      label={$I("left.explore", [lastBiomeName])}
      display={Boolean(
        map.lastBiome &&
        !map.currentBiome &&
        map.squad.hp >= map.getMaxHP() &&
        !game.isReadOnly(),
      )}
      onClick={(e) => {
        e.preventDefault();
        const m = game.village.map;
        if (m.lastBiome && m.squad.hp >= m.getMaxHP()) {
          m.currentBiome = m.lastBiome;
        }
      }}
    />
  );
};

window.WFastExplore = WFastExplore;

export default WFastExplore;
