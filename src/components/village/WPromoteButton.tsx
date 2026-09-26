import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";

const WPromoteButton: React.FC = () => {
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
    name: $I("village.btn.promote"),
    description: $I("village.btn.promote.desc"),
  });

  return (
    <WButton
      model={model}
      onAction={(event) => {
        if (event.shiftKey || event.ctrlKey || event.metaKey) {
          game.village.promoteKittensRepeatedly();
        } else {
          game.village.promoteKittens();
        }
        forceUpdate();
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
    />
  );
};

export default WPromoteButton;
