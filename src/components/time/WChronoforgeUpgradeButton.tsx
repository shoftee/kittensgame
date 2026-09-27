import React from "react";
import clsx from "clsx";
import { usePerMount, useForceUpdate } from "../hooks";
import WButton, {
  buildTogglableSegmentLists,
  withFeedbackAll,
} from "../WButton";

const WChronoforgeUpgradeButton: React.FC<{ id: string }> = ({ id }) => {
  const forceUpdate = useForceUpdate();
  const controller = usePerMount(
    () => new classes.ui.time.ChronoforgeBtnController(game),
  );

  const model = controller.fetchModel({ id });

  const segments: Array<ButtonSegmentModel | ButtonSegmentModel[]> = [
    ...buildTogglableSegmentLists(model, controller),
  ];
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
