import * as React from "react";

import { useContextForceUpdate } from "./ForceUpdateContext";
import { usePerMount } from "./hooks";
import WButton from "./WButton";
import WPanel from "./WPanel";

const WMissionButton: React.FC<{ id: string }> = ({ id }) => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () => new com.nuclearunicorn.game.ui.SpaceProgramBtnController(game),
  );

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

const WSpaceGroundControlPanel: React.FC = () => {
  return (
    <WPanel manager={game.space} title={$I("space.ground.control.label")}>
      {game.space.programs.map((program) => (
        <WMissionButton key={program.name} id={program.name} />
      ))}
    </WPanel>
  );
};

export default WSpaceGroundControlPanel;
