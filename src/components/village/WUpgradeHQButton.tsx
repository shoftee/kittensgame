import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";
import { UpgradeHQController } from "./UpgradeHQController";

const WUpgradeHQButton: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(() => new UpgradeHQController(game));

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

export default WUpgradeHQButton;
