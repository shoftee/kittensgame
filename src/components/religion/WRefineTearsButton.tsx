import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { withFeedbackAll } from "../WButton";
import WButton from "../WButton";

const WRefineTearsButton: React.FC<{
  controller: RefineTearsBtnControllerLike;
}> = ({ controller }) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel({});
  const segments = [model.hundredLink, model.twentyFiveLink, model.fiveLink];

  return (
    <WButton
      model={model}
      onAction={(event) => {
        controller.buyItem(model, event);
        forceUpdate();
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
      segments={withFeedbackAll(segments, forceUpdate)}
    />
  );
};

export default WRefineTearsButton;
