import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";

const WTurnHolyGenocideOffButton: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () => new classes.ui.turnHGOffButtonController(game),
  );

  const model = controller.fetchModel({
    name: $I("prestige.btn.turnHGOff.label"),
    description: $I("prestige.btn.turnHGOff.desc"),
    handler: () => game.religion.turnHGOff(),
  });

  return (
    <WButton
      model={model}
      onAction={(event) => {
        controller.buyItem(model, event);
        forceUpdate();
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
    />
  );
};

export default WTurnHolyGenocideOffButton;
