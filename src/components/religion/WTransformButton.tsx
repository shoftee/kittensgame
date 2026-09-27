import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WButton, { withFeedbackAll } from "../WButton";

const WTransformButton: React.FC<{
  controller: TransformBtnControllerLike;
}> = ({ controller }) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel({});

  const segments = [model.allLink, model.halfLink, model.fifthLink];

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

export default WTransformButton;
