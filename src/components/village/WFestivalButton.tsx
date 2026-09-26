import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton, { withFeedbackAll } from "../WButton";

const WFestivalButton: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () => new classes.village.ui.FestivalButtonController(game),
  );

  const model = controller.fetchModel({});

  const segments = [model.x100Link, model.x10Link];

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
      segments={withFeedbackAll(segments, forceUpdate)}
    />
  );
};

export default WFestivalButton;
