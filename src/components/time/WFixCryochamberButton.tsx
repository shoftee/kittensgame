import React from "react";
import { usePerMount, useForceUpdate } from "../hooks";
import WButton from "../WButton";

const WFixCryochamberButton: React.FC = () => {
  const forceUpdate = useForceUpdate();
  const controller = usePerMount(
    () => new classes.ui.time.FixCryochamberBtnController(game),
  );

  const model = controller.fetchModel({
    name: $I("time.fixCryochambers.label"),
    description: $I("time.fixCryochambers.desc"),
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
    />
  );
};

export default WFixCryochamberButton;
