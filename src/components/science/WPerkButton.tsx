import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WButton from "../WButton";
import type { PrestigeBtnController } from "./PrestigeBtnController";

interface WPerkButtonProps {
  id: string;
  controller: PrestigeBtnController;
}

const WPerkButton: React.FC<WPerkButtonProps> = ({ id, controller }) => {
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

export default WPerkButton;
