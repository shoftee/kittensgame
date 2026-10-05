import React from "react";

import { usePerMount } from "../hooks";
import WPanel from "../WPanel";
import WFixCryochamberButton from "./WFixCryochamberButton";
import { VoidSpaceBtnController } from "./VoidSpaceBtnController";
import WVoidSpaceUpgradeButton from "./WVoidSpaceUpgradeButton";

const WVoidSpacePanel: React.FC = () => {
  const controller = usePerMount(() => new VoidSpaceBtnController(game));

  const hasVoidSpace =
    game.science.get("voidSpace").researched ||
    (game.time.getVSU("usedCryochambers").val ?? 0) > 0;

  return (
    <WPanel
      manager={game.time}
      title={$I("science.voidSpace.label")}
      visible={hasVoidSpace}
    >
      <div>
        <WFixCryochamberButton />
        {game.time.voidspaceUpgrades.map((meta) => (
          <WVoidSpaceUpgradeButton
            key={meta.name}
            controller={controller}
            id={meta.name}
          />
        ))}
      </div>
    </WPanel>
  );
};

export default WVoidSpacePanel;
