import * as React from "react";

import WIconContainer from "./WIconContainer";

const WEnergy: React.FC = () => {
  if (!game.science.get("electricity")?.researched) {
    return null;
  }

  const resPool = game.resPool;
  let className = "";
  if (resPool.energyProd < resPool.energyCons) {
    className = " warning";
  } else if (resPool.energyWinterProd < resPool.energyCons) {
    className = " warningWinter";
  }

  const getTooltip = () => {
    const energy = resPool.energyProd - resPool.energyCons;
    const delta = game.resPool.getEnergyDelta();
    const lines: React.ReactNode[] = [
      <React.Fragment key="prod">
        {$I("navbar.energy.prod.short")}{" "}
        <span className="energyProduction">
          {game.getDisplayValueExt(resPool.energyProd, true, false)}
          {$I("unit.watt")}
        </span>
        <br />
      </React.Fragment>,
      <React.Fragment key="cons">
        {$I("navbar.energy.cons.short")}{" "}
        <span className="energyConsumption">
          -{game.getDisplayValueExt(resPool.energyCons)}
          {$I("unit.watt")}
        </span>
      </React.Fragment>,
    ];
    if (energy < 0) {
      lines.push(
        <React.Fragment key="penalty">
          <br />
          <br />
          {$I("navbar.energy.penalty")}
          <span className="energyPenalty">
            -{Math.floor((1 - delta) * 100)}%
          </span>
        </React.Fragment>,
      );
    }
    return lines;
  };

  return (
    <WIconContainer getTooltip={getTooltip} className={"energy" + className}>
      <div
        className="energyText"
        dangerouslySetInnerHTML={{
          __html:
            game.getDisplayValueExt(resPool.energyProd - resPool.energyCons) +
            $I("unit.watt"),
        }}
      />
    </WIconContainer>
  );
};

export default WEnergy;
