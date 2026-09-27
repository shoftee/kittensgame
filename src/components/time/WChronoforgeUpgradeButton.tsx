import React from "react";
import clsx from "clsx";

import { useForceUpdate } from "../hooks";
import WButton, { withFeedbackAll } from "../WButton";

interface Props {
  controller: classes.ui.time.ChronoforgeBtnController;
  id: string;
}

const WChronoforgeUpgradeButton: React.FC<Props> = ({ controller, id }) => {
  const forceUpdate = useForceUpdate();

  const model = controller.fetchModel({ id });

  const segments: Array<ButtonSegmentModel | ButtonSegmentModel[]> = [];
  if (model.togglable && model.offLinks && model.addLinks) {
    segments.push(model.offLinks, model.addLinks);
  }
  if (model.toggleAutomationLink) {
    segments.push(model.toggleAutomationLink);
  }

  return (
    <WButton
      model={model}
      className={clsx(model.togglable && model.metadata.on > 0 && "bldEnabled")}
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

export default WChronoforgeUpgradeButton;
