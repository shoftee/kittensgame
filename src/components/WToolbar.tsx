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
  game: GamePage;
}

const WToolbar: React.FC<WToolbarProps> = ({ game }) => {
  const [, forceUpdate] = React.useReducer((x) => x + 1, 0);

  React.useEffect(() => {
    const handle = subscribe("ui/update", () => forceUpdate());
    return () => {
      unsubscribe(handle);
    };
  }, []);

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
    WToolbar: React.FC<WToolbarProps>;
  }
}

window.WToolbar = WToolbar;

export default WToolbar;
