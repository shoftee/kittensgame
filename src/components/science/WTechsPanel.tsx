import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";
import WPanel from "../WPanel";

interface WTechButtonProps {
  id: string;
  controller: com.nuclearunicorn.game.ui.TechButtonController;
}

const WTechButton: React.FC<WTechButtonProps> = ({ id, controller }) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel({ id });

  return (
    <WButton
      model={model}
      onAction={(event) => {
        const result = controller.buyItem(model, event);
        if (result.itemBought) {
          forceUpdate();
        }
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
    />
  );
};

const WTechsPanel: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () => new com.nuclearunicorn.game.ui.TechButtonController(game),
  );

  return (
    <WPanel manager={game.science} title={$I("techs.panel.label")}>
      <div style={{ float: "right" }}>
        <input
          id="toggleResearched"
          type="checkbox"
          checked={Boolean(game.science.hideResearched)}
          style={{ display: game.science.get("civil") ? "" : "none" }}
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
