import * as React from "react";

interface LeviathansInfoView {
  /** "3.5 / 5" style charge display; absent while the elders are unfed. */
  energy?: string;
  timeToLeave: string;
  bcoinPriceDisplay?: string;
  bcoinPriceRaw?: number;
}

function buildLeviathansInfo(): LeviathansInfoView {
  const leviathans = game.diplomacy.get("leviathans")!;
  const info: LeviathansInfoView = {
    timeToLeave: game.toDisplayDays(leviathans.duration),
  };
  if (leviathans.energy) {
    const markerCap = game.diplomacy.getMarkerCap();
    const isInteger = (num: number) => Math.abs(num - Math.round(num)) < 0.0001;
    info.energy =
      leviathans.energy.toFixed(isInteger(leviathans.energy) ? 0 : 1) +
      " / " +
      markerCap;
  }
  if (game.science.get("antimatter").researched) {
    const bcoinPrice = game.calendar.getCryptoPrice();
    info.bcoinPriceRaw = bcoinPrice;
    info.bcoinPriceDisplay =
      game.getDisplayValueExt(bcoinPrice, false, false, 5) + "R";
  }
  return info;
}

const WLeviathansInfo: React.FC = () => {
  const info = buildLeviathansInfo();

  return (
    <div>
      {info.energy ? (
        <React.Fragment>
          {$I("trade.leviathans.energy") + info.energy}
          <br />
        </React.Fragment>
      ) : null}
      {$I("trade.leviathans.timeToLeave") + info.timeToLeave}
      {info.bcoinPriceDisplay ? (
        <React.Fragment>
          <br /> {$I("trade.bcoin.price")}{" "}
          <span
            style={{ cursor: "pointer" }}
            title={String(info.bcoinPriceRaw)}
          >
            {info.bcoinPriceDisplay}
          </span>
        </React.Fragment>
      ) : null}
    </div>
  );
};

export default WLeviathansInfo;
