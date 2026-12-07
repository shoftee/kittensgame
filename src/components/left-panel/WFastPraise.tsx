import * as React from "react";

import WFastLink from "./WFastLink";

declare global {
  interface Window {
    WFastPraise: React.FC;
  }
}

const WFastPraise: React.FC = () => (
  <WFastLink
    id="fastPraiseContainer"
    section
    label={$I("left.praise")}
    display={!game.isReadOnly()}
    visible={game.religion.faith > 0}
    onClick={(e) => game.praise(e.nativeEvent)}
  />
);

window.WFastPraise = WFastPraise;

export default WFastPraise;
