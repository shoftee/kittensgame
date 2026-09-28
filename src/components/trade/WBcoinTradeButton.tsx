import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";
import { BcoinTradeButtonController } from "./BcoinTradeButtonController";

const WBcoinTradeButton: React.FC<{ trade: "buy" | "sell" }> = ({ trade }) => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(() => new BcoinTradeButtonController(game));

  const model = controller.fetchModel({ trade });

  return (
    <WButton
      model={model}
      onAction={(event) => {
        const result = controller.buyItem(model, event);
        if (result.itemBought) {
          forceUpdate();
        }
      }}
    />
  );
};

export default WBcoinTradeButton;
