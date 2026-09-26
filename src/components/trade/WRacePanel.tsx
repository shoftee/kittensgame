import * as React from "react";
import clsx from "clsx";

import { useContextForceUpdate } from "../ForceUpdateContext";
import WAutoPinnedButton from "./WAutoPinnedButton";
import WBcoinTradeButton from "./WBcoinTradeButton";
import WCrashBcoinButton from "./WCrashBcoinButton";
import WEmbassyButton from "./WEmbassyButton";
import WFeedEldersButton from "./WFeedEldersButton";
import WLeviathansInfo from "./WLeviathansInfo";
import WTradeButton from "./WTradeButton";

interface TradeLineView {
  /** "buys" for the first line, "sells" for every sells line. */
  prefixClass: "buys" | "sells";
  prefix: string;
  name: string;
  amount: string;
}

function getRaceAttitude(race: Race): string {
  const finalStanding = game.diplomacy.getFinalStanding(race);
  return race.standing > 0
    ? "friendly"
    : race.standing == 0
      ? finalStanding > 0
        ? "nowFriendly"
        : "neutral"
      : finalStanding < 0
        ? "hostile"
        : "nowNeutral";
}

function buildRaceTradeLines(race: Race): TradeLineView[] {
  const tradeVolume = game.diplomacy.getTradeVolume();
  const tradeRatio =
    1 +
    game.diplomacy.getTradeRatio() +
    game.diplomacy.calculateTradeBonusFromPolicies(race.name, game) +
    game.diplomacy.calculateTradeBonusFromChallenges(game);
  const currentSeason = game.calendar.getCurSeason().name;

  const lines: TradeLineView[] = [];
  const buys = race.buys[0];
  const buyRes = game.resPool.get(buys.name);
  lines.push({
    prefixClass: "buys",
    prefix: $I("trade.buys") + ": ",
    name: buyRes.title || buyRes.name,
    amount: game.diplomacy.getDisplayTradeValue(buys.val * tradeVolume),
  });

  race.sells.forEach((s, j) => {
    if (!game.diplomacy.isValidTrade(s, race)) {
      return;
    }
    const res = game.resPool.get(s.name);
    const average =
      s.value *
      tradeRatio *
      tradeVolume *
      (1 + (race.energy ?? 0) * 0.02) *
      (1 + (s.seasons ? s.seasons[currentSeason] : 0));
    lines.push({
      prefixClass: "sells",
      prefix: j == 0 ? $I("trade.sells") + ": " : "",
      name: res.title || res.name,
      amount:
        game.diplomacy.getDisplayTradeValue(
          average * (1 - (s.width ?? 0) / 2),
        ) +
        " - " +
        game.diplomacy.getDisplayTradeValue(average * (1 + (s.width ?? 0) / 2)),
    });
  });

  if (race.name == "zebras") {
    const zebraRelationModifierTitanium =
      game.getEffect("zebraRelationModifier") *
      (game.bld.getBuildingExt("tradepost")?.meta.effects["tradeRatio"] ?? 0);
    const titanium = game.resPool.get("titanium");
    const displayedVal = game.diplomacy.getDisplayTradeValue(
      (1.5 + game.resPool.get("ship").value * 0.03) *
        (1 + zebraRelationModifierTitanium) *
        tradeVolume,
    );
    lines.push({
      prefixClass: "sells",
      prefix: "",
      name: titanium.title || titanium.name,
      amount: displayedVal + " - " + displayedVal,
    });
  }

  return lines;
}

const WRacePanel: React.FC<{ race: Race }> = ({ race }) => {
  const forceUpdate = useContextForceUpdate();
  const isElders = race.name === "leviathans";
  const tradeLines = buildRaceTradeLines(race);
  const attitude = $I("trade.attitude." + getRaceAttitude(race));
  const hasBcoinTrading =
    game.science.get("blackchain").researched ||
    game.resPool.get("blackcoin").value > 0;
  const hasBcoinCrash =
    game.science.get("antimatter").researched &&
    game.workshop.get("invisibleBlackHand").researched;

  const toggle = () => {
    race.collapsed = !race.collapsed;
    forceUpdate();
  };

  return (
    <div className="panelContainer">
      <div
        className={clsx("toggle", race.collapsed && "collapsed")}
        tabIndex={0}
        style={{ float: "right" }}
        onClick={toggle}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            toggle();
          }
        }}
      >
        {race.collapsed ? "+" : "-"}
      </div>
      <div
        className="title"
        dangerouslySetInnerHTML={{
          __html:
            race.title + " <span class='attitude'>" + attitude + "</span>",
        }}
      />
      <div className="container trade-race" hidden={race.collapsed}>
        <div className="left">
          {isElders && <WLeviathansInfo />}
          {tradeLines.map((line, i) => (
            <div key={i}>
              <span className={line.prefixClass}>{line.prefix}</span>
              {line.name} <span className="tradeAmount">{line.amount}</span>
            </div>
          ))}
        </div>
        <div className="right">
          {isElders && <WFeedEldersButton />}
          <WTradeButton race={race} />
          {isElders ? (
            <WAutoPinnedButton race={race} />
          ) : (
            <WEmbassyButton race={race} />
          )}
          {isElders && hasBcoinTrading && (
            <div className="crypto-trade">
              <WBcoinTradeButton
                labelKey="trade.bcoin.buy"
                descriptionKey="trade.bcoin.buy.desc"
                trade={() => game.diplomacy.buyBcoin()}
              />
              <WBcoinTradeButton
                labelKey="trade.bcoin.sell"
                descriptionKey="trade.bcoin.sell.desc"
                trade={() => game.diplomacy.sellBcoin()}
              />
            </div>
          )}
          {isElders && hasBcoinCrash && <WCrashBcoinButton />}
        </div>
        <div className="clear" />
      </div>
    </div>
  );
};

export default WRacePanel;
