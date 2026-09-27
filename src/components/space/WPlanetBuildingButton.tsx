import clsx from "clsx";
import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WButton, { withFeedbackAll } from "../WButton";

interface WPlanetBuildingButtonProps {
  id: string;
  controller: classes.ui.space.PlanetBuildingBtnController;
}

const WPlanetBuildingButton: React.FC<WPlanetBuildingButtonProps> = ({
  id,
  controller,
}) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel({ id });

  const segments: Array<ButtonSegmentModel | ButtonSegmentModel[]> = [];
  if (model.sellLink) {
    segments.push(model.sellLink);
  }
  if (model.togglable && model.offLinks && model.addLinks) {
    segments.push(model.offLinks, model.addLinks);
  }

  return (
    <WButton
      model={model}
      className={clsx(
        model.sellLink && "hasSellLink",
        model.sellLink &&
          (model.metadata.val > 9 || model.metadata.name.length > 10) &&
          "small-text",
        model.togglable && model.metadata.on > 0 && "bldEnabled",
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

export default WPlanetBuildingButton;
