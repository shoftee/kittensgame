import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WButton from "../WButton";
import type { PraiseBtnController } from "./PraiseBtnController";
import type { ResetFaithBtnController } from "./ResetFaithBtnController";

const WModernButton: React.FC<{
  controller:
    | PraiseBtnController
    | ResetFaithBtnController
    | com.nuclearunicorn.game.ui.TranscendBtnController;
}> = ({ controller }) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel({});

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

export default WModernButton;
