import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton, { withFeedbackAll } from "../WButton";

const WTradeButton: React.FC<{ race: Race }> = ({ race }) => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () => new com.nuclearunicorn.game.ui.TradeButtonController(game),
  );

  const model = controller.fetchModel({ race });

  const segments = [model.allLink, model.halfLink, model.fifthLink];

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
      segments={withFeedbackAll(segments, forceUpdate)}
    />
  );
};

export default WTradeButton;
