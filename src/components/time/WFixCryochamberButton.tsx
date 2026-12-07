import React from "react";
import { usePerMount, useForceUpdate } from "../hooks";
import WButton from "../WButton";
import { FixCryochamberBtnController } from "./FixCryochamberBtnController";

const WFixCryochamberButton: React.FC = () => {
  const forceUpdate = useForceUpdate();
  const controller = usePerMount(() => new FixCryochamberBtnController(game));

  const model = controller.fetchModel({});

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
