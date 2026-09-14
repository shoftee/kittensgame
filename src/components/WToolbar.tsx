import * as React from "react";

import useUiUpdate from "./useUiUpdate";
import WLogin from "./WLogin";
import {
  WToolbarHappiness,
  WToolbarEnergy,
  WToolbarPollution,
  WToolbarFPS,
  WBLS,
} from "./WToolbarIcons";

const WToolbar: React.FC = () => {
  useUiUpdate();

  const icons = [
    <WToolbarFPS game={game} key="fps" />,
    game.opts.disablePollution ? null : (
      <WToolbarPollution game={game} key="pollution" />
    ),
    <WToolbarHappiness game={game} key="happiness" />,
    <WToolbarEnergy game={game} key="energy" />,
    <WBLS game={game} key="bLS" />,
    !game.isReadOnly() && <WLogin game={game} key="login" />,
  ];

  return <div className="icons-container">{icons}</div>;
};

declare global {
  interface Window {
    WToolbar: React.FC;
  }
}

window.WToolbar = WToolbar;

export default WToolbar;
