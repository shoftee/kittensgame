import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";
import { ChallengeBtnController } from "./ChallengeBtnController";

const WChallengeButton: React.FC<{ challenge: Challenge }> = ({
  challenge,
}) => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(() => new ChallengeBtnController(game));

  const model = controller.fetchModel({ id: challenge.name });
  controller.fetchExtendedModel(model);

  return (
    <WButton
      model={model}
      onAction={(event) => {
        controller.buyItem(model, event);
        forceUpdate();
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
    />
  );
};

export default WChallengeButton;
