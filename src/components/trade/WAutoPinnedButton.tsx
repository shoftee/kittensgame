import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";

const WAutoPinnedButton: React.FC<{ race: Race }> = ({ race }) => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () => new classes.diplomacy.ui.AutoPinnedButtonController(game),
  );

  const model = controller.fetchModel({
    name: $I("trade.autopinned.labelOff"),
    description: $I("trade.autopinned.desc"),
    race,
    handler: () => {
      race.autoPinned = !race.autoPinned;
      forceUpdate();
    },
  });

  const pinLink: ButtonSegmentModel = {
    title: race.pinned ? "[v]" : "[ ]",
    tooltip: race.pinned
      ? $I("trade.embassy.pinned")
      : $I("trade.embassy.unpinned"),
    handler: () => {
      if (race.name != "leviathans") {
        return;
      }
      race.pinned = !race.pinned;
      forceUpdate();
    },
  };

  return (
    <WButton
      model={model}
      onAction={(event) => controller.buyItem(model, event)}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
      segments={[pinLink]}
    />
  );
};

export default WAutoPinnedButton;
