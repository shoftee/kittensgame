import * as React from "react";

import { usePerMount, useForceUpdate } from "../hooks";
import WButton from "../WButton";
import { AccelerateTimeBtnController } from "./AccelerateTimeBtnController";

const WTimeAccelerationButton: React.FC = () => {
  const forceUpdate = useForceUpdate();
  const controller = usePerMount(() => new AccelerateTimeBtnController(game));

  const model = controller.fetchModel({});

  return (
    <WButton
      model={model}
      onAction={() => {
        controller.buyItem();
        forceUpdate();
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
      segments={controller.getLinks(model)}
    />
  );
};

export default WTimeAccelerationButton;
