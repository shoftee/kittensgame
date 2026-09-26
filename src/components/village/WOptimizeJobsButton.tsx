import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";

const WOptimizeJobsButton: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () =>
      new classes.village.ui.VillageButtonController(game, {
        updateVisible(model) {
          model.visible =
            Boolean(game.village.leader) &&
            game.village.canHaveLeaderOrPromote();
        },
      }),
  );

  const model = controller.fetchModel({
    name: $I("village.btn.manage"),
    description: $I("village.btn.manage.desc"),
    handler: () => game.village.optimizeJobs(),
  });

  return (
    <WButton
      model={model}
      onAction={() => {
        game.village.optimizeJobs();
        forceUpdate();
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
    />
  );
};

export default WOptimizeJobsButton;
