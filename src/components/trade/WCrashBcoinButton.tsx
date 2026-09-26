import * as React from "react";

import { confirmAction } from "../confirmAction";
import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";

const WCrashBcoinButton: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () => new com.nuclearunicorn.game.ui.CrashBcoinButtonController(game),
  );

  const model = controller.fetchModel({
    name: $I("trade.bcoin.crash"),
    description: $I("trade.bcoin.crash.desc"),
    handler: () => {
      const numBcoins = game.resPool.get("blackcoin").value;
      let confirmMsg =
        numBcoins > 0
          ? $I("trade.bcoin.crash.confirmation.msg", [
              game.getDisplayValueExt(numBcoins),
            ])
          : $I("trade.bcoin.crash.confirmation.msg.alt");
      const tcPrice = model.prices[0].val;
      if (tcPrice >= 0.01 * game.resPool.get("timeCrystal").value) {
        confirmMsg += "\n" + $I("trade.bcoin.crash.confirmation.tcCost");
      }
      confirmAction(
        $I("trade.bcoin.crash.confirmation.title"),
        confirmMsg,
        () => {
          game.calendar.correctCryptoPrice();
        },
      );
    },
  });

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
