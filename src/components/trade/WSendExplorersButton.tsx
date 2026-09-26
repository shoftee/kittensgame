import * as React from "react";

import { usePerMount } from "../hooks";
import WButton from "../WButton";

const WSendExplorersButton: React.FC = () => {
  const controller = usePerMount(
    () => new classes.trade.ui.SendExplorersButtonController(game),
  );

  const model = controller.fetchModel({
    name: $I("trade.send.explorers"),
    description: $I("trade.send.explorers.desc"),
    prices: [{ name: "manpower", val: 1000 }],
  });

  return (
    <WButton
      model={model}
      className="explore"
      onAction={(event) => controller.buyItem(model, event)}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
    />
  );
};

export default WSendExplorersButton;
