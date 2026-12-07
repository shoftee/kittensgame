import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WPanel from "../WPanel";
import { TechButtonController } from "./TechButtonController";
import WTechButton from "./WTechButton";

const WTechsPanel: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(() => new TechButtonController(game));

  return (
    <WPanel manager={game.science} title={$I("techs.panel.label")}>
      <div
        style={{
          float: "right",
          display: game.science.get("civil").researched ? "" : "none",
        }}
      >
        <input
          id="toggleResearched"
          type="checkbox"
          checked={Boolean(game.science.hideResearched)}
          onChange={() => {
            game.science.hideResearched = !game.science.hideResearched;
            forceUpdate();
          }}
        />
        <label htmlFor="toggleResearched">
          {$I("science.toggleResearched.label")}
        </label>
      </div>
      {game.science.techs.map((tech) => (
        <WTechButton key={tech.name} id={tech.name} controller={controller} />
      ))}
      <div style={{ clear: "both" }} />
    </WPanel>
  );
};

export default WTechsPanel;
