import React from "react";
import { usePerMount, useForceUpdate } from "../hooks";
import WButton from "../WButton";

const WShatterButton: React.FC = () => {
  const forceUpdate = useForceUpdate();
  const controller = usePerMount(
    () => new classes.ui.time.ShatterTCBtnController(game),
  );

  const model = controller.fetchModel({
    name: $I("time.shatter.tc"),
    description: $I("time.shatter.tc.desc"),
    prices: [{ name: "timeCrystal", val: 1 }],
  });

  const segments = [
    model.tenErasLink,
    model.previousCycleLink,
    model.nextCycleLink,
  ];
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

export default WShatterButton;
