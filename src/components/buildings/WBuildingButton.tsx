import clsx from "clsx";
import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WButton, { withFeedbackAll } from "../WButton";
import type { BuildingBtnModernController } from "./BuildingBtnModernController";

interface Props {
  model: BuildingBtnModernModel;
  controller: BuildingBtnModernController;
}

const WBuildingButton: React.FC<Props> = ({ model, controller }) => {
  const forceUpdate = useContextForceUpdate();

  return (
    <WButton
      model={model}
      className={clsx(
        model.sellLink && "hasSellLink",
        model.sellLink &&
          ((model.metadata.val as number) > 9 ||
            model.metadata.name.length > 10) &&
          "small-text",
        (model.togglable || model.togglableOnOffLink) &&
          (model.metadata.on as number) > 0 &&
          (model.metadata.lackResConvert ? "bldlackResConvert" : "bldEnabled"),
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

export default WBuildingButton;
