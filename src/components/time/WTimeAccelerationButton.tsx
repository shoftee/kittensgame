import * as React from "react";

import { usePerMount, useForceUpdate } from "../hooks";
import WButton from "../WButton";

const WTimeAccelerationButton: React.FC = () => {
  const forceUpdate = useForceUpdate();
  const controller = usePerMount(
    () => new classes.ui.time.AccelerateTimeBtnController(game),
  );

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
