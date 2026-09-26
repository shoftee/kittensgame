import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton, { withFeedbackAll } from "../WButton";

const WRefineButton: React.FC<{ twoRow: boolean }> = ({ twoRow }) => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () => new classes.game.ui.RefineCatnipButtonController(game),
  );

  const isEnriched = game.workshop.get("advancedRefinement").researched;
  const model: RefineCatnipBtnModel = controller.fetchModel({
    name: $I("buildings.refineCatnip.label"),
    description: $I("buildings.refineCatnip.desc"),
    handler: () => {
      game.bld.refineCatnip();
    },
    prices: [{ name: "catnip", val: isEnriched ? 50 : 100 }],
    twoRow,
  });

  const segments = [];
  if (model.x100Link) {
    segments.push(model.x100Link);
  }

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
      segments={withFeedbackAll(segments, forceUpdate)}
    />
  );
};

export default WRefineButton;
