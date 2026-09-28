import * as React from "react";

import { usePerMount } from "../hooks";
import { SacrificeUnicornBtnController } from "../religion/SacrificeUnicornBtnController";
import WFastLink from "./WFastLink";

declare global {
  interface Window {
    WFastSacrifice: React.FC;
  }
}

const WFastSacrifice: React.FC = () => {
  const controller = usePerMount(() => new SacrificeUnicornBtnController(game));
  const model = controller.fetchModel({});

  const display =
    game.religion.getHasUnlockedUnicornSacrifice() && !game.isReadOnly();
  const maxAvailableSacrifices = display ? controller.getCanAfford(model) : 0;

  return (
    <WFastLink
      id="fastSacrificeContainer"
      section
      label={$I("left.sacrifice")}
      display={display}
      visible={maxAvailableSacrifices >= 1}
      count={maxAvailableSacrifices}
      onClick={(e) => {
        e.preventDefault();
        controller.transform(model, 1 /*all*/);
      }}
    />
  );
};

window.WFastSacrifice = WFastSacrifice;

export default WFastSacrifice;
