import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";

const WRedeemGiftButton: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () =>
      new classes.village.ui.VillageButtonController(game, {
        updateVisible(model) {
          const elderBox = game.resPool.get("elderBox");
          model.visible =
            !game.isEldermass() && elderBox.value > 0 && !elderBox.isHidden;
        },
      }),
  );

  const model = controller.fetchModel({
    name: $I("village.btn.unwrap"),
    description: "",
    handler: () => {
      game.ui.confirm("", $I("village.btn.unwrap.confirmation.msg"), () => {
        game.redeemGift();
        forceUpdate();
      });
    },
  });

  return (
    <WButton
      model={model}
      onAction={() => {
        game.ui.confirm("", $I("village.btn.unwrap.confirmation.msg"), () => {
          game.redeemGift();
          forceUpdate();
        });
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
    />
  );
};

export default WRedeemGiftButton;
