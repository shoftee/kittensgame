import React from "react";

import { usePerMount, useForceUpdate } from "../hooks";
import WButton, { withFeedbackAll } from "../WButton";
import { ShatterTCBtnController } from "./ShatterTCBtnController";

const WShatterButton: React.FC = () => {
  const forceUpdate = useForceUpdate();
  const controller = usePerMount(() => new ShatterTCBtnController(game));

  const model = controller.fetchModel({});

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
      segments={withFeedbackAll(controller.getLinks(model), forceUpdate)}
    />
  );
};

export default WShatterButton;
