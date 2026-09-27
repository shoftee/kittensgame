import React from "react";
import { usePerMount, useForceUpdate } from "../hooks";
import WButton from "../WButton";

const WUseHeatButton: React.FC = () => {
  const forceUpdate = useForceUpdate();
  const controller = usePerMount(
    () => new classes.ui.time.UseHeatBtnController(game),
  );

  const model = controller.fetchModel({
    name: $I("time.use.heat"),
    description: $I("time.use.heat.desc"),
  });

  const segments = [model.useAllLink];
  if (model.customLink) {
    segments.push(model.customLink);
  }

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
      segments={segments}
    />
  );
};

export default WUseHeatButton;
