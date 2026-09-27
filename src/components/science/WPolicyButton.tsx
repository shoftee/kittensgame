import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WButton from "../WButton";

interface WPolicyButtonProps {
  id: string;
  controller: classes.ui.PolicyBtnController;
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
