import * as React from "react";

import { usePerMount } from "../hooks";
import WPanel from "../WPanel";
import { PlanetBuildingBtnController } from "./PlanetBuildingBtnController";
import WPlanetBuildingButton from "./WPlanetBuildingButton";

function buildPlanetLabel(planet: Planet): string {
  let title = "";
  if (game.prestige.getPerk("numerology")?.researched) {
    for (const cycle of game.calendar.cycles) {
      if (
        cycle.name == planet.name ||
        (planet.name == "moon" && cycle.name == "redmoon")
      ) {
        title += cycle.uglyph + " ";
      }
    }
  }
  return title + planet.label;
}

function buildPlanetTitle(planet: Planet): string {
  const title = buildPlanetLabel(planet);
  if (!planet.reached && planet.routeDays > 0) {
    const routeSpeed =
      game.getEffect("routeSpeed") != 0 ? game.getEffect("routeSpeed") : 1;
    return (
      title +
      " | ETA: " +
      game.toDisplayDays(Math.round(planet.routeDays / routeSpeed))
    );
  }
  return title;
}

interface WPlanetPanelProps {
  planet: Planet;
}

const WPlanetPanel: React.FC<WPlanetPanelProps> = ({ planet }) => {
  const controller = usePerMount(() => new PlanetBuildingBtnController(game));

  return (
    <WPanel
      manager={game.space}
      title={buildPlanetTitle(planet)}
      registerKey={buildPlanetLabel(planet)}
    >
      {(planet.buildings ?? []).map((building) => (
        <WPlanetBuildingButton
          key={building.name}
          id={building.name}
          controller={controller}
        />
      ))}
    </WPanel>
  );
};

export default WPlanetPanel;
