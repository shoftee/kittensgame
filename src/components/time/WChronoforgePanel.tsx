import React from "react";
import WPanel from "../WPanel";

import { usePerMount } from "../hooks";
import { ChronoforgeBtnController } from "./ChronoforgeBtnController";
import WChronoforgeUpgradeButton from "./WChronoforgeUpgradeButton";
import WShatterButton from "./WShatterButton";
import WUseHeatButton from "./WUseHeatButton";

const WChronoforgePanel: React.FC = () => {
  const controller = usePerMount(() => new ChronoforgeBtnController(game));

  const hasChronoforge = game.workshop.get("chronoforge").researched;
  return (
    <WPanel
      manager={game.time}
      title={$I("workshop.chronoforge.label")}
      visible={hasChronoforge}
    >
      <div>
        <WShatterButton />
        <WUseHeatButton />
        {game.time.chronoforgeUpgrades.map((meta) => (
          <WChronoforgeUpgradeButton
            key={meta.name}
            controller={controller}
            id={meta.name}
          />
        ))}
      </div>
    </WPanel>
  );
};

export default WChronoforgePanel;
