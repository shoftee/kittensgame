import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import { RefineCatnipButtonController } from "./RefineCatnipButtonController";
import WButton, { withFeedbackAll } from "../WButton";

const WRefineButton: React.FC<{ twoRow: boolean }> = ({ twoRow }) => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(() => new RefineCatnipButtonController(game));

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
      segments={withFeedbackAll(controller.getLinks(model), forceUpdate)}
    />
  );
};

export default WRefineButton;
