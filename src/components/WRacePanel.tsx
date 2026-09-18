import * as React from "react";
import clsx from "clsx";

import { useContextForceUpdate } from "./ForceUpdateContext";
import { useButtonController } from "./hooks";
import WButton from "./WButton";

interface TradeLineView {
  /** "buys" for the first line, "sells" for every sells line. */
  prefixClass: "buys" | "sells";
  prefix: string;
  name: string;
  amount: string;
}

interface LeviathansInfoView {
  /** "3.5 / 5" style charge display; absent while the elders are unfed. */
  energy?: string;
  timeToLeave: string;
  bcoinPriceDisplay?: string;
  bcoinPriceRaw?: number;
}

function displayTradeValue(value: number): string {
  return game.getDisplayValueExt(value, false, false, 0);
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
    amount: displayTradeValue(buys.val * tradeVolume),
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
        displayTradeValue(average * (1 - (s.width ?? 0) / 2)) +
        " - " +
        displayTradeValue(average * (1 + (s.width ?? 0) / 2)),
    });
  });

  if (race.name == "zebras") {
    const zebraRelationModifierTitanium =
      game.getEffect("zebraRelationModifier") *
      (game.bld.getBuildingExt("tradepost")?.meta.effects["tradeRatio"] ?? 0);
    const titanium = game.resPool.get("titanium");
    const displayedVal = displayTradeValue(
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

function buildTradePrices(race: Race): ResourcePrice[] {
  const tradeVolume = game.diplomacy.getTradeVolume();
  return [
    { name: "manpower", val: game.diplomacy.getManpowerCost() },
    { name: "gold", val: game.diplomacy.getGoldCost() },
    ...race.buys.map((b) => ({
      name: b.name,
      val: b.val * tradeVolume,
    })),
  ];
}

function buildTradeLinks(
  race: Race,
  tradeMax: number | undefined,
  forceUpdate: () => void,
): ButtonLinkModel[] {
  const half = tradeMax === undefined ? NaN : Math.floor(tradeMax / 2);
  const fifth = tradeMax === undefined ? NaN : Math.floor(tradeMax / 5);
  const usePercentage = game.opts.usePercentageConsumptionValues === true;
  const showNonApplicable = game.opts.showNonApplicableButtons === true;

  return [
    {
      title: $I("btn.all.minor"),
      tooltip: "x" + displayTradeValue(tradeMax ?? 0),
      handler: () => {
        game.diplomacy.tradeAll(race);
        forceUpdate();
      },
    },
    {
      title: usePercentage ? "50%" : "x" + displayTradeValue(half),
      tooltip: usePercentage ? "x" + displayTradeValue(half) : "50%",
      handler: () => {
        game.diplomacy.tradeMultiple(race, half);
        forceUpdate();
      },
      visible:
        showNonApplicable || game.diplomacy.hasMultipleResources(race, 50),
    },
    {
      title: usePercentage ? "20%" : "x" + displayTradeValue(fifth),
      tooltip: usePercentage ? "x" + displayTradeValue(fifth) : "20%",
      handler: () => {
        game.diplomacy.tradeMultiple(race, fifth);
        forceUpdate();
      },
      visible:
        showNonApplicable || game.diplomacy.hasMultipleResources(race, 25),
    },
  ];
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

const WTradeButton: React.FC<{ race: Race }> = ({ race }) => {
  const forceUpdate = useContextForceUpdate();
  const controller = useButtonController(
    () => new com.nuclearunicorn.game.ui.TradeButtonController(game),
  );

  const model = controller.fetchModel({
    name: $I("trade.send.caravan"),
    description: $I("trade.send.caravan.desc"),
    prices: buildTradePrices(race),
    handler: () => {
      game.diplomacy.trade(race);
      forceUpdate();
    },
  });

  return (
    <WButton
      model={model}
      className="trade"
      onAction={(event) => controller.buyItem(model, event)}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
      links={buildTradeLinks(
        race,
        game.diplomacy.getMaxTradeAmt(race),
        forceUpdate,
      )}
    />
  );
};

const WEmbassyButton: React.FC<{ race: Race }> = ({ race }) => {
  const forceUpdate = useContextForceUpdate();
  const controller = useButtonController(
    () => new classes.diplomacy.ui.EmbassyButtonController(game),
  );

  const model = controller.fetchModel({
    prices: race.embassyPrices,
    race,
  } as EmbassyTooltipOptions);

  const pinLink: ButtonLinkModel = {
    title: race.pinned ? "[v]" : "[ ]",
    tooltip: race.pinned
      ? $I("trade.embassy.pinned")
      : $I("trade.embassy.unpinned"),
    handler: () => {
      if (!race.embassyLevel) {
        return;
      }
      race.pinned = !race.pinned;
      forceUpdate();
    },
  };

  return (
    <WButton
      model={model}
      onAction={(event) => controller.buyItem(model, event)}
      tooltip={() =>
        EmbassyButtonHelper.getTooltipHTML(
          controller,
          model as ButtonTooltipModel<EmbassyTooltipOptions>,
        )
      }
      links={[pinLink]}
    />
  );
};

const WAutoPinnedButton: React.FC<{ race: Race }> = ({ race }) => {
  const forceUpdate = useContextForceUpdate();
  const controller = useButtonController(
    () => new classes.diplomacy.ui.AutoPinnedButtonController(game),
  );

  const model = controller.fetchModel({
    name: $I("trade.autopinned.labelOff"),
    description: $I("trade.autopinned.desc"),
    race,
    handler: () => {
      race.autoPinned = !race.autoPinned;
      forceUpdate();
    },
  } as ButtonOptions);

  const pinLink: ButtonLinkModel = {
    title: race.pinned ? "[v]" : "[ ]",
    tooltip: race.pinned
      ? $I("trade.embassy.pinned")
      : $I("trade.embassy.unpinned"),
    handler: () => {
      if (race.name != "leviathans") {
        return;
      }
      race.pinned = !race.pinned;
      forceUpdate();
    },
  };

  return (
    <WButton
      model={model}
      onAction={(event) => controller.buyItem(model, event)}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
      links={[pinLink]}
    />
  );
};

const WFeedEldersButton: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = useButtonController(
    () => new com.nuclearunicorn.game.ui.ButtonModernController(game),
  );

  const model = controller.fetchModel({
    name: $I("trade.msg.elders.feed"),
    description: $I("trade.msg.elders.feed.desc"),
  });

  return (
    <WButton
      model={model}
      onAction={(event) => {
        const mouse = event as MouseEvent;
        const batchSize = mouse.shiftKey
          ? 10000
          : mouse.ctrlKey || mouse.metaKey
            ? (game.opts.batchSize ?? 1)
            : 1;
        game.diplomacy.feedElders(batchSize);
        forceUpdate();
      }}
    />
  );
};

const WBcoinTradeButton: React.FC<{
  labelKey: string;
  descriptionKey: string;
  trade: () => void;
}> = ({ labelKey, descriptionKey, trade }) => {
  const forceUpdate = useContextForceUpdate();
  const controller = useButtonController(
    () => new com.nuclearunicorn.game.ui.ButtonModernController(game),
  );

  const model = controller.fetchModel({
    name: $I(labelKey),
    description: $I(descriptionKey),
    handler: () => {
      trade();
      forceUpdate();
    },
  });

  return (
    <WButton
      model={model}
      onAction={(event) => controller.buyItem(model, event)}
    />
  );
};

const WCrashBcoinButton: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = useButtonController(
    () => new com.nuclearunicorn.game.ui.CrashBcoinButtonController(game),
  );

  const model = controller.fetchModel({
    name: $I("trade.bcoin.crash"),
    description: $I("trade.bcoin.crash.desc"),
    handler: () => {
      if (game.opts.noConfirm) {
        game.calendar.correctCryptoPrice();
        return;
      }
      const numBcoins = game.resPool.get("blackcoin").value;
      let confirmMsg =
        numBcoins > 0
          ? $I("trade.bcoin.crash.confirmation.msg", [
              game.getDisplayValueExt(numBcoins),
            ])
          : $I("trade.bcoin.crash.confirmation.msg.alt");
      const tcPrice = model.prices[0].val;
      if (tcPrice >= 0.01 * game.resPool.get("timeCrystal").value) {
        confirmMsg += "\n" + $I("trade.bcoin.crash.confirmation.tcCost");
      }
      game.ui.confirm(
        $I("trade.bcoin.crash.confirmation.title"),
        confirmMsg,
        () => {
          game.calendar.correctCryptoPrice();
        },
      );
    },
  });

  return (
    <WButton
      model={model}
      onAction={(event) => {
        const result = controller.buyItem(model, event);
        if (result.itemBought) {
          forceUpdate();
        }
      }}
    />
  );
};

const LeviathansInfo: React.FC = () => {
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
          {isElders && <LeviathansInfo />}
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
