import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";

const WCrashBcoinButton: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () => new com.nuclearunicorn.game.ui.CrashBcoinButtonController(game),
  );

  const model = controller.fetchModel({});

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

export default WCrashBcoinButton;
