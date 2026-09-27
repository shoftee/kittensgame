import clsx from "clsx";
import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { buildTogglableSegmentLists, withFeedbackAll } from "../WButton";
import WButton from "../WButton";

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
  if (model.hasSellLink) {
    segments.push({
      title: $I("btn.sell.minor"),
      handler: (event) => {
        controller.sell(event, model);
      },
      tooltipPayload: () => ButtonModernHelper.getSellTooltip(game, model),
    });
  }
  segments.push(...buildTogglableSegmentLists(model, controller));

  return (
    <WButton
      model={model}
      className={clsx(
        model.hasSellLink && "hasSellLink",
        model.hasSellLink &&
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
