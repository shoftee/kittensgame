import * as React from "react";

import { usePerMount } from "../hooks";
import WButton from "../WButton";
import { SendExplorersButtonController } from "./SendExplorersButtonController";

const WSendExplorersButton: React.FC = () => {
  const controller = usePerMount(() => new SendExplorersButtonController(game));

  const model = controller.fetchModel({});

  return (
    <WButton
      model={model}
      className="explore"
      onAction={(event) => controller.buyItem(model, event)}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
    />
  );
};

export default WSendExplorersButton;
