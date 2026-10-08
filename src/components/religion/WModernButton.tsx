import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WButton from "../WButton";
import type { PayDebtBtnController } from "./PayDebtBtnController";
import type { PraiseBtnController } from "./PraiseBtnController";
import type { ResetFaithBtnController } from "./ResetFaithBtnController";
import type { TranscendBtnController } from "./TranscendBtnController";

const WModernButton: React.FC<{
  controller:
    | PayDebtBtnController
    | PraiseBtnController
    | ResetFaithBtnController
    | TranscendBtnController;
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
