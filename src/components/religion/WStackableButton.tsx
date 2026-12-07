import clsx from "clsx";
import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WButton, { withFeedbackAll } from "../WButton";
import { ReligionBtnController } from "./ReligionBtnController";
import { ZigguratBtnController } from "./ZigguratBtnController";

const WStackableButton: React.FC<{
  controller:
    | ReligionBtnController
    | ZigguratBtnController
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
        const result = controller.buyItem(model, event);
        if (result.itemBought) {
          forceUpdate();
        }
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
      segments={withFeedbackAll(controller.getLinks(model), forceUpdate)}
    />
  );
};

export default WStackableButton;
