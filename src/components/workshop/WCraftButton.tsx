import clsx from "clsx";
import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WButton from "../WButton";

interface WCraftButtonProps {
  craft: CraftRecipe;
  controller: com.nuclearunicorn.game.ui.CraftButtonController;
}

const WCraftButton: React.FC<WCraftButtonProps> = ({ craft, controller }) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel({
    name: craft.label,
    description: craft.description,
    craft: craft.name,
    prices: game.workshop.getCraftPrice(craft),
  });

  const segments: Array<ButtonSegmentModel | ButtonSegmentModel[]> = [
    model.unassignCraftLinks.map((segment) => ({
      ...segment,
      handler: (event) => {
        segment.handler(event);
        forceUpdate();
      },
    })),
    model.assignCraftLinks.map((segment) => ({
      ...segment,
      handler: (event) => {
        segment.handler(event);
        forceUpdate();
      },
    })),
  ];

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
      segments={segments}
    />
  );
};

export default WCraftButton;
