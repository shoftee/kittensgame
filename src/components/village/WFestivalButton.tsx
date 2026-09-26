import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton, { withFeedbackAll } from "../WButton";

const WFestivalButton: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () => new classes.village.ui.FestivalButtonController(game),
  );

  const model = controller.fetchModel({
    name: $I("village.btn.festival"),
    description: $I("village.btn.festival.desc"),
    handler: () => game.village.holdFestival(1),
    prices: [
      { name: "manpower", val: 1500 },
      { name: "culture", val: 5000 },
      { name: "parchment", val: 2500 },
    ],
  });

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
      segments={withFeedbackAll(
        [{ ...model.x100Link, cssClass: "rightestLink" }, model.x10Link],
        forceUpdate,
      )}
    />
  );
};

export default WFestivalButton;
