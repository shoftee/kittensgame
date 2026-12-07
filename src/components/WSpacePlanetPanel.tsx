import clsx from "clsx";
import * as React from "react";

import { useContextForceUpdate } from "./ForceUpdateContext";
import { buildTogglableSegmentLists } from "./WButton";
import { usePerMount } from "./hooks";
import WButton from "./WButton";
import WPanel from "./WPanel";

interface WPlanetBuildingButtonProps {
  id: string;
  controller: classes.ui.space.PlanetBuildingBtnController;
}

const WPlanetBuildingButton: React.FC<WPlanetBuildingButtonProps> = ({
  id,
  controller,
}) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel({ id });

  const segments: Array<ButtonSegmentModel | ButtonSegmentModel[]> = [];
  if (model.hasSellLink) {
    segments.push({
      title: $I("btn.sell.minor"),
      handler: (event) => {
        controller.sell(event, model);
        forceUpdate();
      },
      tooltipPayload: () => ButtonModernHelper.getSellTooltip(game, model),
    });
  }
  segments.push(...buildTogglableSegmentLists(model, controller, forceUpdate));

  return (
    <WButton
      model={model}
      className={clsx(
        model.hasSellLink && "hasSellLink",
        model.hasSellLink &&
          (model.metadata.val > 9 || model.metadata.name.length > 10) &&
          "small-text",
        model.togglable && model.metadata.on > 0 && "bldEnabled",
      )}
      onAction={(event) => {
        const result = controller.buyItem(model, event);
        if (result.itemBought) {
          forceUpdate();
        }
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
      segments={segments}
    />
  );
};

function buildPlanetLabel(planet: Planet): string {
  let title = "";
  if (game.prestige.getPerk("numerology").researched) {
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

interface WSpacePlanetPanelProps {
  planet: Planet;
}

const WSpacePlanetPanel: React.FC<WSpacePlanetPanelProps> = ({ planet }) => {
  const controller = usePerMount(
    () => new classes.ui.space.PlanetBuildingBtnController(game),
  );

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

export default WSpacePlanetPanel;
