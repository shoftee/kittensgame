import * as React from "react";

import { useUiUpdate } from "../hooks";
import WLogin from "./WLogin";
import WEnergy from "./WEnergy";
import WFramerate from "./WFramerate";
import WHappiness from "./WHappiness";
import WPollution from "./WPollution";
import WSorrow from "./WSorrow";

// TODO(shoftee): these tooltips embed game logic in the view — the components
// compute happiness/pollution/energy breakdowns from raw game internals, the
// reverse of the resource-row split where the game supplies computed values.
// The game should expose ready-made breakdowns and the components should only
// render that list. Same applies to WPollution's message-level
// selection and WHappiness's penalty/mitigation math.

const WToolbar: React.FC = () => {
  useUiUpdate();

  return (
    <div className="icons-container">
      <WFramerate />
      <WPollution />
      <WHappiness />
      <WEnergy />
      <WSorrow />
      <WLogin />
    </div>
  );
};

declare global {
  interface Window {
    WToolbar: React.FC;
  }
}

window.WToolbar = WToolbar;

export default WToolbar;
