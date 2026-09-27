import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";

const WBurnParagonButton: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () => new classes.ui.BurnParagonBtnController(game),
  );

  const model = controller.fetchModel({
    name: $I("prestige.btn.burnParagon.label"),
    description: $I("prestige.btn.burnParagon.desc"),
    handler: () => game.discardParagon(),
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

export default WBurnParagonButton;
