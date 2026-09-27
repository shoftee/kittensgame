import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WButton from "../WButton";

const WRefineTearsButton: React.FC<{
  controller: RefineTearsBtnControllerLike;
  options: ButtonOptions;
}> = ({ controller, options }) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel(options);

  const segments = [
    model.hundredLink,
    model.twentyFiveLink,
    model.fiveLink,
  ].map((segment) => ({
    title: segment.title,
    visible: segment.visible,
    handler: () => {
      controller.buyItem(model, null, segment.count);
      forceUpdate();
    },
  }));

  return (
    <WButton
      model={model}
      onAction={(event) => {
        controller.buyItem(model, event);
        forceUpdate();
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
      segments={segments}
    />
  );
};

export default WRefineTearsButton;
