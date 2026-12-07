import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton, { withFeedbackAll } from "../WButton";
import { EmbassyButtonController } from "./EmbassyButtonController";

const WEmbassyButton: React.FC<{ race: Race }> = ({ race }) => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(() => new EmbassyButtonController(game));

  const model = controller.fetchModel({ race });

  return (
    <WButton
      model={model}
      onAction={(event) => controller.buyItem(model, event)}
      tooltip={() => EmbassyButtonHelper.getTooltipHTML(controller, model)}
      segments={withFeedbackAll(controller.getLinks(model), forceUpdate)}
    />
  );
};

export default WEmbassyButton;
