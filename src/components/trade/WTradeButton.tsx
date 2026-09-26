import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";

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
): ButtonSegmentModel[] {
  const half = tradeMax === undefined ? NaN : Math.floor(tradeMax / 2);
  const fifth = tradeMax === undefined ? NaN : Math.floor(tradeMax / 5);
  const usePercentage = game.opts.usePercentageConsumptionValues === true;
  const showNonApplicable = game.opts.showNonApplicableButtons === true;

  return [
    {
      title: $I("btn.all.minor"),
      tooltip: "x" + game.diplomacy.getDisplayTradeValue(tradeMax ?? 0),
      handler: () => {
        game.diplomacy.tradeAll(race);
        forceUpdate();
      },
    },
    {
      title: usePercentage
        ? "50%"
        : "x" + game.diplomacy.getDisplayTradeValue(half),
      tooltip: usePercentage
        ? "x" + game.diplomacy.getDisplayTradeValue(half)
        : "50%",
      handler: () => {
        game.diplomacy.tradeMultiple(race, half);
        forceUpdate();
      },
      visible:
        showNonApplicable || game.diplomacy.hasMultipleResources(race, 50),
    },
    {
      title: usePercentage
        ? "20%"
        : "x" + game.diplomacy.getDisplayTradeValue(fifth),
      tooltip: usePercentage
        ? "x" + game.diplomacy.getDisplayTradeValue(fifth)
        : "20%",
      handler: () => {
        game.diplomacy.tradeMultiple(race, fifth);
        forceUpdate();
      },
      visible:
        showNonApplicable || game.diplomacy.hasMultipleResources(race, 25),
    },
  ];
}

const WTradeButton: React.FC<{ race: Race }> = ({ race }) => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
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
      segments={buildTradeLinks(
        race,
        game.diplomacy.getMaxTradeAmt(race),
        forceUpdate,
      )}
    />
  );
};

export default WTradeButton;
