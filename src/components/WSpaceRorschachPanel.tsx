import * as React from "react";

import WPanel from "./WPanel";

const WSpaceRorschachPanel: React.FC = () => {
  return (
    <WPanel
      manager={game.space}
      title={$I("space.panel.rorshach.label")}
      visible={Boolean(game.space.getProgram("rorschachMission")?.on)}
    >
      <div>
        <span />
      </div>
    </WPanel>
  );
};

export default WSpaceRorschachPanel;
