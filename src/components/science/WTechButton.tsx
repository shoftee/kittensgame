import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WButton from "../WButton";

interface WTechButtonProps {
  id: string;
  controller: com.nuclearunicorn.game.ui.TechButtonController;
}

const WTechButton: React.FC<WTechButtonProps> = ({ id, controller }) => {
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

export default WTechButton;
