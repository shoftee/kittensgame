import clsx from "clsx";
import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WButton, { withFeedbackAll } from "../WButton";

const WStackableButton: React.FC<{
  controller:
    | com.nuclearunicorn.game.ui.ReligionBtnController
    | com.nuclearunicorn.game.ui.ZigguratBtnController
    | classes.ui.TranscendenceBtnController
    | com.nuclearunicorn.game.ui.PactsBtnController;
  options: ButtonOptions;
}> = ({ controller, options }) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel(options);

  return (
    <WButton
      model={model}
      className={clsx(
        model.sellLink && "hasSellLink",
        model.togglable && model.metadata.on > 0 && "bldEnabled",
      )}
      onAction={(event) => {
        controller.buyItem(model, event);
        forceUpdate();
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
      segments={withFeedbackAll(controller.getLinks(model), forceUpdate)}
    />
  );
};

export default WStackableButton;
