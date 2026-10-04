import clsx from "clsx";
import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WButton, { withFeedbackAll } from "../WButton";

interface Props {
  id: string;
  controller: classes.ui.space.PlanetBuildingBtnController;
}

const WPlanetBuildingButton: React.FC<Props> = ({ id, controller }) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel({ id });

  return (
    <WButton
      model={model}
      className={clsx(
        model.sellLink && "hasSellLink",
        model.sellLink &&
          ((model.metadata.val ?? 0) > 9 || model.metadata.name.length > 10) &&
          "small-text",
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

export default WPlanetBuildingButton;
