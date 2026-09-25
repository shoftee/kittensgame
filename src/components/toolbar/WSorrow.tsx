import clsx from "clsx";
import * as React from "react";

import WIconContainer from "./WIconContainer";

const WSorrow: React.FC = () => {
  const sorrowRes = game.resPool.get("sorrow");
  const sorrow = sorrowRes.value;
  if (!sorrow) {
    return null;
  }

  const isMax = sorrowRes.value == sorrowRes.maxValue;
  const getTooltip = () => $I("resources.sorrow.full");
  return (
    <WIconContainer
      getTooltip={getTooltip}
      className={clsx("sorrow", isMax && "max")}
    >
      <div>{$I("resources.sorrow.short") + ": " + sorrow.toFixed() + "%"}</div>
    </WIconContainer>
  );
};

export default WSorrow;
