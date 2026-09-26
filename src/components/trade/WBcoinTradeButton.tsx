import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";

const WBcoinTradeButton: React.FC<{
  labelKey: string;
  descriptionKey: string;
  trade: () => void;
}> = ({ labelKey, descriptionKey, trade }) => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () => new com.nuclearunicorn.game.ui.ButtonController(game),
  );

  const model = controller.fetchModel({
    name: $I(labelKey),
    description: $I(descriptionKey),
    handler: () => {
      trade();
      forceUpdate();
    },
  });

  return (
    <WButton
      model={model}
      onAction={(event) => controller.buyItem(model, event)}
    />
  );
};

export default WBcoinTradeButton;
