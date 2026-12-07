import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WButton from "../WButton";
import { ZebraUpgradeButtonController } from "./ZebraUpgradeButtonController";

interface WZebraUpgradeButtonProps {
  id: ZebraUpgradeName;
  controller: ZebraUpgradeButtonController;
}

const WZebraUpgradeButton: React.FC<WZebraUpgradeButtonProps> = ({
  id,
  controller,
}) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel({ id });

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

export default WZebraUpgradeButton;
