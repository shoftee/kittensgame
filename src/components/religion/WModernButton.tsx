import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WButton from "../WButton";

const WModernButton: React.FC<{
  controller:
    | com.nuclearunicorn.game.ui.PraiseBtnController
    | com.nuclearunicorn.game.ui.ResetFaithBtnController
    | com.nuclearunicorn.game.ui.TranscendBtnController;
  options: ButtonOptions;
}> = ({ controller, options }) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel(options);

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
