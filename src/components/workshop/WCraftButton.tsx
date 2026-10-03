import clsx from "clsx";
import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WButton, { withFeedbackAll } from "../WButton";
import type { CraftButtonController } from "./CraftButtonController";

interface Props {
  recipe: CraftName;
  controller: CraftButtonController;
}

const WCraftButton: React.FC<Props> = ({ recipe, controller }) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel({ recipe });

  return (
    <WButton
      model={model}
      className={clsx(
        (model.craft.value ?? 0) > 0 && "craftOn",
        (model.craft.value ?? 0) > 0 &&
          (model.craft.isLimitedAmt ? "bldlackResConvert" : "bldEnabled"),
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

export default WCraftButton;
