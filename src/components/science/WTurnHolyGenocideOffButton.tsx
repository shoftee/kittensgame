import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";
import { TurnHolyGenocideOffButtonController } from "./TurnHolyGenocideOffButtonController";

const WTurnHolyGenocideOffButton: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () => new TurnHolyGenocideOffButtonController(game),
  );

  const model = controller.fetchModel({});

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
