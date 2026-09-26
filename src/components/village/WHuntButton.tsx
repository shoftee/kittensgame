import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton, { withFeedbackAll } from "../WButton";

const WHuntButton: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () => new classes.village.ui.HuntButtonController(game),
  );

  const manpowerCost = 100 - game.getEffect("huntCatpowerDiscount");
  const model = controller.fetchModel({
    name: $I("village.btn.hunters"),
    description: $I("village.btn.hunters.desc"),
    prices: [{ name: "manpower", val: manpowerCost }],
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
        [model.allLink, model.halfLink, model.fifthLink],
        forceUpdate,
      )}
    />
  );
};

export default WHuntButton;
