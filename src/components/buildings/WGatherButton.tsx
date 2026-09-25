import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";

const WGatherButton: React.FC<{ twoRow: boolean }> = ({ twoRow }) => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () => new classes.game.ui.GatherCatnipButtonController(game),
  );

  const model = controller.fetchModel({
    name: $I("buildings.gatherCatnip.label"),
    description: $I("buildings.gatherCatnip.desc"),
    twoRow,
  });

  return (
    <WButton
      model={model}
      onAction={(event) => {
        const result = controller.buyItem(model, event);
        if (result.itemBought) {
          forceUpdate();
        }
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
    />
  );
};

export default WGatherButton;
