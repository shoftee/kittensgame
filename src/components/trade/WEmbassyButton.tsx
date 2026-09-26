import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";

const WEmbassyButton: React.FC<{ race: Race }> = ({ race }) => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () => new classes.diplomacy.ui.EmbassyButtonController(game),
  );

  const model = controller.fetchModel({
    prices: race.embassyPrices,
    race,
  });

  const pinLink: ButtonSegmentModel = {
    title: race.pinned ? "[v]" : "[ ]",
    tooltip: race.pinned
      ? $I("trade.embassy.pinned")
      : $I("trade.embassy.unpinned"),
    handler: () => {
      if (!race.embassyLevel) {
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
      tooltip={() => EmbassyButtonHelper.getTooltipHTML(controller, model)}
      segments={[pinLink]}
    />
  );
};

export default WEmbassyButton;
