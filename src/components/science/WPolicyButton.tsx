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
        controller.buyItem(model, event);
        forceUpdate();
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
    />
  );
};

export default WPolicyButton;
