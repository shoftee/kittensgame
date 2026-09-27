import React from "react";
import WPanel from "../WPanel";
import WShatterButton from "./WShatterButton";
import WUseHeatButton from "./WUseHeatButton";
import WChronoforgeUpgradeButton from "./WChronoforgeUpgradeButton";

const WChronoforgePanel: React.FC = () => {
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
          <WChronoforgeUpgradeButton key={meta.name} id={meta.name} />
        ))}
      </div>
    </WPanel>
  );
};

export default WChronoforgePanel;
