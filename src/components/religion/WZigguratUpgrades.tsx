import * as React from "react";

import { usePerMount } from "../hooks";
import WStackableButton from "../WStackableButton";
import { ZigguratBtnController } from "./ZigguratBtnController";

const WZigguratUpgrades: React.FC = () => {
  const zigguratController = usePerMount(() => new ZigguratBtnController(game));

  return (
    <>
      {game.religion.zigguratUpgrades.map((upgr) => (
        <WStackableButton
          key={upgr.name}
          controller={zigguratController}
          options={{ id: upgr.name }}
        />
      ))}
    </>
  );
};

export default WZigguratUpgrades;
