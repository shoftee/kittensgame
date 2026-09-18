import * as React from "react";

import { ForceUpdateProvider } from "./ForceUpdateContext";
import WRacePanel from "./WRacePanel";
import { useButtonController, useUiUpdate } from "./hooks";
import WButton from "./WButton";

const WSendExplorersButton: React.FC = () => {
  const controller = useButtonController(
    () => new classes.trade.ui.SendExplorersButtonController(game),
  );

  const model = controller.fetchModel({
    name: $I("trade.send.explorers"),
    description: $I("trade.send.explorers.desc"),
    prices: [{ name: "manpower", val: 1000 }],
  });

  return (
    <WButton
      model={model}
      className="explore"
      onAction={(event) => controller.buyItem(model, event)}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
    />
  );
};

const WTradeTab: React.FC = () => {
  const forceUpdate = useUiUpdate(() => game.ui.activeTabId === "Trade");

  const sharkMerchantsPolicy = game.science.getPolicy(
    "sharkRelationsMerchants",
  );
  const tradeEffectiveness =
    game.diplomacy.getTradeRatio() +
    game.diplomacy.calculateTradeBonusFromChallenges(game);

  const setAllCollapsed = (collapsed: boolean) => {
    for (const race of game.diplomacy.races) {
      if (race.unlocked) {
        race.collapsed = collapsed;
      }
    }
    forceUpdate();
  };

  return (
    <ForceUpdateProvider forceUpdate={forceUpdate}>
      <div className="expandAllBar" style={{ float: "left" }}>
        <span>
          {$I("trade.effectiveness", [
            game.getDisplayValueExt(tradeEffectiveness * 100, false, false, 0),
          ])}
        </span>
        {sharkMerchantsPolicy?.researched ? (
          <React.Fragment>
            <br />
            <span>
              {$I("trade.effectiveness.sharkRelationsMerchants", [
                game.toDisplayPercentage(
                  sharkMerchantsPolicy.lastCalculatedBonus ?? 0,
                  0,
                  false,
                ),
              ])}
            </span>
          </React.Fragment>
        ) : null}
      </div>
      <div className="expandAllBar">
        <a
          href="#"
          onClick={(event) => {
            event.preventDefault();
            setAllCollapsed(false);
          }}
        >
          {$I("common.expand.all")}
        </a>
        <span> | </span>
        <a
          href="#"
          onClick={(event) => {
            event.preventDefault();
            setAllCollapsed(true);
          }}
        >
          {$I("common.collapse.all")}
        </a>
      </div>
      <div className="clear" />
      {game.diplomacy.races
        .filter((race) => race.unlocked)
        .map((race) => (
          <WRacePanel key={race.name} race={race} />
        ))}
      <div style={{ marginBottom: "15px" }} />
      <WSendExplorersButton />
      <div className="clear" />
    </ForceUpdateProvider>
  );
};

declare global {
  interface Window {
    WTradeTab: typeof WTradeTab;
  }
}

window.WTradeTab = WTradeTab;

export default WTradeTab;
