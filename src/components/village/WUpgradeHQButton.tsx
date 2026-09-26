import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";

const WUpgradeHQButton: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () => new classes.village.ui.map.UpgradeHQController(game),
  );

  const model = controller.fetchModel({
    name: $I("village.btn.upgradeHQ"),
    description: $I("village.btn.upgradeHQ.desc"),
    prices: [{ name: "manpower", val: 250 }],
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

export default WUpgradeHQButton;
