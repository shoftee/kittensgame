import * as React from "react";

import WPanel from "../WPanel";
import WMissionButton from "./WMissionButton";

const WGroundControlPanel: React.FC = () => {
  return (
    <WPanel manager={game.space} title={$I("space.ground.control.label")}>
      {game.space.programs.map((program) => (
        <WMissionButton key={program.name} id={program.name} />
      ))}
    </WPanel>
  );
};

export default WGroundControlPanel;
