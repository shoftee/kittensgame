import * as React from "react";

import { usePerMount } from "../hooks";
import WPanel from "../WPanel";
import { RefineTimeCrystalBtnController } from "./RefineTimeCrystalBtnController";
import { SacrificeAlicornsBtnController } from "./SacrificeAlicornsBtnController";
import { SacrificeUnicornBtnController } from "./SacrificeUnicornBtnController";
import WRefineTearsButton from "./WRefineTearsButton";
import WTransformButton from "./WTransformButton";
import WZigguratUpgrades from "./WZigguratUpgrades";

const WZigguratPanel: React.FC = () => {
  const alicornsController = usePerMount(
    () => new SacrificeAlicornsBtnController(game),
  );
  const unicornController = usePerMount(
    () => new SacrificeUnicornBtnController(game),
  );
  const refineTCController = usePerMount(
    () => new RefineTimeCrystalBtnController(game),
  );

  if ((game.bld.get("ziggurat")?.on ?? 0) <= 0) {
    return null;
  }

  return (
    <WPanel manager={game.religion} title={$I("religion.panel.ziggurat.label")}>
      <WTransformButton controller={unicornController} />
      <WTransformButton controller={alicornsController} />
      <WRefineTearsButton />
      <WTransformButton controller={refineTCController} />
      <WZigguratUpgrades />
    </WPanel>
  );
};

export default WZigguratPanel;
