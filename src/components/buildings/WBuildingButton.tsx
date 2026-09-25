import clsx from "clsx";
import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WButton, { buildTogglableSegmentLists, withFeedback } from "../WButton";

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
  if (model.showSellLink) {
    segments.push({
      title: $I("btn.sell.minor"),
      handler: (event) => {
        controller.sell(event, model);
        forceUpdate();
      },
      tooltipPayload: () => ButtonModernHelper.getSellTooltip(game, model),
    });
  }
  segments.push(...buildTogglableSegmentLists(model, controller, forceUpdate));
  if (model.togglableOnOffLink) {
    segments.push(withFeedback(model.togglableOnOffLink, forceUpdate));
  }
  if (model.toggleAutomationLink) {
    segments.push(withFeedback(model.toggleAutomationLink, forceUpdate));
  }
  if (model.stageLinks) {
    segments.push(
      ...model.stageLinks.map((segment) => withFeedback(segment, forceUpdate)),
    );
  }

  return (
    <WButton
      model={model}
      className={clsx(
        model.showSellLink && "hasSellLink",
        model.hasSellLink &&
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
      segments={segments}
    />
  );
};

export default WBuildingButton;
