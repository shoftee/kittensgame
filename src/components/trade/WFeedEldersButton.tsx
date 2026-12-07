import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";
import { FeedEldersButtonController } from "./FeedEldersButtonController";

const WFeedEldersButton: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(() => new FeedEldersButtonController(game));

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

export default WFeedEldersButton;
