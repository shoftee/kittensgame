import React from "react";
import clsx from "clsx";

import { useForceUpdate } from "../hooks";
import WButton, { withFeedbackAll } from "../WButton";
import type { ChronoforgeBtnController } from "./ChronoforgeBtnController";

interface Props {
  controller: ChronoforgeBtnController;
  id: ChronoforgeUpgradeName;
}

const WChronoforgeUpgradeButton: React.FC<Props> = ({ controller, id }) => {
  const forceUpdate = useForceUpdate();
  const model = controller.fetchModel({ id });

  return (
    <WButton
      model={model}
      className={clsx(
        model.togglable && (model.metadata.on ?? 0) > 0 && "bldEnabled",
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

export default WChronoforgeUpgradeButton;
