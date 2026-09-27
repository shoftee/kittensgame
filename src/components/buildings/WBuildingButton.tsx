import clsx from "clsx";
import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WButton, { withFeedbackAll } from "../WButton";

interface WBuildingButtonProps {
  model: BuildingBtnModel;
  controller: classes.ui.btn.BuildingBtnModernController;
}

const WBuildingButton: React.FC<WBuildingButtonProps> = ({
  model,
  controller,
}) => {
  const forceUpdate = useContextForceUpdate();

  const segments: Array<ButtonSegmentModel | ButtonSegmentModel[]> = [];
  if (model.sellLink) {
    segments.push(model.sellLink);
  }
  if (model.togglable && model.offLinks && model.addLinks) {
    segments.push(model.offLinks, model.addLinks);
  }
  if (model.togglableOnOffLink) {
    segments.push(model.togglableOnOffLink);
  }
  if (model.toggleAutomationLink) {
    segments.push(model.toggleAutomationLink);
  }
  if (model.stageLinks) {
    segments.push(...model.stageLinks);
  }

  return (
    <WButton
      model={model}
      className={clsx(
        model.sellLink && "hasSellLink",
        model.sellLink &&
          (model.metadata.val > 9 || model.metadata.name.length > 10) &&
          "small-text",
        (model.togglable || model.togglableOnOffLink) &&
          model.metadata.on > 0 &&
          (model.metadata.lackResConvert ? "bldlackResConvert" : "bldEnabled"),
      )}
      onAction={(event) => {
        const result = controller.buyItem(model, event);
        if (result.itemBought) {
          forceUpdate();
        }
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
      segments={withFeedbackAll(segments, forceUpdate)}
    />
  );
};

export default WBuildingButton;
