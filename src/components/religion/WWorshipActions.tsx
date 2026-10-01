import * as React from "react";

import { usePerMount } from "../hooks";
import { PraiseBtnController } from "./PraiseBtnController";
import { ResetFaithBtnController } from "./ResetFaithBtnController";
import WModernButton from "./WModernButton";

function worshipText(): string {
  const faith = game.religion.faith;
  const bonus = game.religion.getSolarRevolutionRatio();
  const total = faith
    ? $I("religion.faithCount.pool", [game.getDisplayValueExt(faith)])
    : "";
  if (bonus == 0) {
    return total;
  }
  return (
    total +
    " (+" +
    game.getDisplayValueExt(100 * bonus) +
    "% " +
    $I("religion.faithCount.bonus") +
    ")"
  );
}

const WWorshipActions: React.FC = () => {
  const praiseController = usePerMount(() => new PraiseBtnController(game));
  const adoreController = usePerMount(() => new ResetFaithBtnController(game));

  return (
    <>
      <span className="worshipText">{worshipText()}</span>
      <WModernButton controller={praiseController} />
      <WModernButton controller={adoreController} />
    </>
  );
};

export default WWorshipActions;
