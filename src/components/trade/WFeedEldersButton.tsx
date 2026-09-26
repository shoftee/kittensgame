import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";

const WFeedEldersButton: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () => new com.nuclearunicorn.game.ui.ButtonController(game),
  );

  const model = controller.fetchModel({
    name: $I("trade.msg.elders.feed"),
    description: $I("trade.msg.elders.feed.desc"),
  });

  return (
    <WButton
      model={model}
      onAction={(event) => {
        const batchSize = event.shiftKey
          ? 10000
          : event.ctrlKey || event.metaKey
            ? (game.opts.batchSize ?? 1)
            : 1;
        game.diplomacy.feedElders(batchSize);
        forceUpdate();
      }}
    />
  );
};

export default WFeedEldersButton;
