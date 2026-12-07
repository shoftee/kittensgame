import * as React from "react";

import WPanel from "../WPanel";
import WTooltipContent from "../WTooltipContent";
import WFestivalButton from "./WFestivalButton";
import WHuntButton from "./WHuntButton";
import WOptimizeJobsButton from "./WOptimizeJobsButton";
import WPromoteButton from "./WPromoteButton";
import WRedeemGiftButton from "./WRedeemGiftButton";

const WManagementPanel: React.FC = () => {
  const happinessRef = React.useRef<HTMLTableCellElement>(null);

  const visible =
    game.village.getKittens() >= 5 || game.resPool.get("zebras").value > 0;

  const happiness = game.village.happiness * 100;
  const happinessVal =
    happiness < 10000
      ? Math.floor(happiness)
      : game.getDisplayValueExt(happiness);
  const festivalDays = game.calendar.festivalDays;

  return (
    <WPanel
      manager={game.village}
      title={$I("village.panel.management")}
      visible={visible}
    >
      <table className="village-table">
        <tbody>
          <tr>
            <td ref={happinessRef} className="village-happiness">
              {$I("village.census.lbl.happiness")}: {happinessVal}%
              {festivalDays ? (
                <>
                  <br />
                  <br />
                  {$I("village.census.lbl.festival.duration")}{" "}
                  {game.toDisplayDays(festivalDays)}
                </>
              ) : null}
            </td>
            <td>
              <WHuntButton />
              <WFestivalButton />
              <WOptimizeJobsButton />
              <WPromoteButton />
              <WRedeemGiftButton />
            </td>
          </tr>
        </tbody>
      </table>
      <WTooltipContent target={happinessRef} left={200}>
        {$I("village.panel.management.desc")}
      </WTooltipContent>
    </WPanel>
  );
};

export default WManagementPanel;
