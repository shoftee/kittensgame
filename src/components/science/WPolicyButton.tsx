import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WButton from "../WButton";
import { PolicyBtnController } from "./PolicyBtnController";

interface WPolicyButtonProps {
  id: PolicyId;
  controller: PolicyBtnController;
}

const WPolicyButton: React.FC<WPolicyButtonProps> = ({ id, controller }) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel({ id });

  return (
    <WButton
      model={model}
      onAction={(event) => {
        const result = controller.buyItem(model, event);
        if (result.itemBought) {
          forceUpdate();
        } else if (result.def) {
          result.def.then((deferredResult) => {
            if (deferredResult.itemBought) {
              forceUpdate();
            }
          });
        }
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
    />
  );
};

export default WPolicyButton;
