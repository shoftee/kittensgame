import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton, { withFeedback } from "../WButton";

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

  const segments: ButtonSegmentModel[] = [];
  if (model.x100Link) {
    segments.push(withFeedback(model.x100Link, forceUpdate));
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
      segments={segments}
    />
  );
};

export default WRefineButton;
