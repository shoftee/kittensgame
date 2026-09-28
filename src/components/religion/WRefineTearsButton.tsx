import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import { withFeedbackAll } from "../WButton";
import WButton from "../WButton";
import { RefineTearsBtnController } from "./RefineTearsBtnController";

const WRefineTearsButton: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(() => new RefineTearsBtnController(game));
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

export default WRefineTearsButton;
