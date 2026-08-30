import * as React from "react";
import {
  WToolbarHappiness,
  WToolbarEnergy,
  WToolbarPollution,
  WToolbarFPS,
  WBLS,
} from "./WToolbarIcons";
import WLogin from "./WLogin";

interface WToolbarProps {
  game: typeof game;
}

declare global {
  interface Window {
    WToolbar: React.FC<WToolbarProps>;
  }
}

const WToolbar: React.FC<WToolbarProps> = ({ game: g }) => {
  const [, forceUpdate] = React.useReducer((x) => x + 1, 0);

  React.useEffect(() => {
    const handle = subscribe("ui/update", () => forceUpdate());
    return () => {
      unsubscribe(handle);
    };
  }, []);

  const icons = [
    <WToolbarFPS game={g} key="fps" />,
    g.opts.disablePollution ? null : (
      <WToolbarPollution game={g} key="pollution" />
    ),
    <WToolbarHappiness game={g} key="happiness" />,
    <WToolbarEnergy game={g} key="energy" />,
    <WBLS game={g} key="bLS" />,
    !g.isReadOnly() && <WLogin game={g} key="login" />,
  ];

  return <div className="icons-container">{icons}</div>;
};

window.WToolbar = WToolbar;

export default WToolbar;
