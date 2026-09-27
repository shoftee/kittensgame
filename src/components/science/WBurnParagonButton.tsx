import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";
import { BurnParagonBtnController } from "./BurnParagonBtnController";

const WBurnParagonButton: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(() => new BurnParagonBtnController(game));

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

export default WBurnParagonButton;
