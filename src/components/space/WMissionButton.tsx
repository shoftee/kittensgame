import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";
import { SpaceProgramBtnController } from "./SpaceProgramBtnController";

const WMissionButton: React.FC<{ id: SpaceUpgradeName }> = ({ id }) => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(() => new SpaceProgramBtnController(game));

  const model = controller.fetchModel({ id });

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

export default WMissionButton;
