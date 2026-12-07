import * as React from "react";

import { usePerMount } from "../hooks";
import WPanel from "../WPanel";
import { TranscendenceBtnController } from "./TranscendenceBtnController";
import WStackableButton from "../WStackableButton";

const WCryptotheologyPanel: React.FC = () => {
  const controller = usePerMount(() => new TranscendenceBtnController(game));
  const visible = Boolean(
    game.science.get("cryptotheology")?.researched &&
    game.religion.transcendenceTier > 0,
  );

  return (
    <WPanel
      manager={game.religion}
      title={$I("religion.panel.cryptotheology.label")}
      visible={visible}
    >
      <div>
        <span
          id="cryptotheologyInfo"
          style={{ display: "inline-block", marginBottom: "10px" }}
        >
          {$I("religion.panel.cryptotheology.info")}
        </span>
        <div>
          {game.religion.transcendenceUpgrades.map((upgr) => (
            <WStackableButton
              key={upgr.name}
              controller={controller}
              options={{ id: upgr.name }}
            />
          ))}
        </div>
      </div>
    </WPanel>
  );
};

export default WCryptotheologyPanel;
