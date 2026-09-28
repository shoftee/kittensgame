import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton, { withFeedbackAll } from "../WButton";
import { TradeButtonController } from "./TradeButtonController";

const WTradeButton: React.FC<{ race: Race }> = ({ race }) => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(() => new TradeButtonController(game));

  const model = controller.fetchModel({ race });

  return (
    <WButton
      model={model}
      className="trade"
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

export default WTradeButton;
