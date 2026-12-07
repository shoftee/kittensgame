import * as React from "react";

import { usePerMount } from "../hooks";
import WPanel from "../WPanel";
import { ZebraUpgradeButtonController } from "./ZebraUpgradeButtonController";
import WZebraUpgradeButton from "./WZebraUpgradeButton";

const WZebraUpgradesPanel: React.FC = () => {
  const controller = usePerMount(() => new ZebraUpgradeButtonController(game));

  const zebraWorkshopVal =
    game.bld.getBuildingExt("zebraWorkshop")?.meta.val ?? 0;
  if (zebraWorkshopVal <= 0) {
    return null;
  }

  return (
    <WPanel
      manager={game.workshop}
      title={$I("workshop.zebraUpgradesPanel.label")}
    >
      {game.workshop.zebraUpgrades.map((zebraUpgrade) => (
        <WZebraUpgradeButton
          key={zebraUpgrade.name}
          id={zebraUpgrade.name}
          controller={controller}
        />
      ))}
    </WPanel>
  );
};

export default WZebraUpgradesPanel;
