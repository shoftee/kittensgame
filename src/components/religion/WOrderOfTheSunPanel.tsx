import * as React from "react";

import { usePerMount } from "../hooks";
import WPanel from "../WPanel";
import { PraiseBtnController } from "./PraiseBtnController";
import { ReligionBtnController } from "./ReligionBtnController";
import { ResetFaithBtnController } from "./ResetFaithBtnController";
import WStackableButton from "./WStackableButton";
import { TranscendBtnController } from "./TranscendBtnController";
import WModernButton from "./WModernButton";

const WOrderOfTheSunPanel: React.FC = () => {
  const religionController = usePerMount(() => new ReligionBtnController(game));
  const praiseController = usePerMount(() => new PraiseBtnController(game));
  const adoreController = usePerMount(() => new ResetFaithBtnController(game));
  const transcendController = usePerMount(
    () => new TranscendBtnController(game),
  );

  if (game.challenges.isActive("atheism")) {
    return null;
  }

  const faith = game.religion.faith;
  const bonus = game.religion.getSolarRevolutionRatio();
  const worship =
    (faith
      ? $I("religion.faithCount.pool", [game.getDisplayValueExt(faith)])
      : "") +
    (bonus != 0
      ? " (+" +
        game.getDisplayValueExt(100 * bonus) +
        "% " +
        $I("religion.faithCount.bonus") +
        ")"
      : "");

  return (
    <WPanel
      manager={game.religion}
      title={$I("religion.panel.orderOfTheSun.label")}
    >
      <span style={{ display: "inline-block", marginBottom: "10px" }}>
        {worship}
      </span>
      <WModernButton controller={praiseController} />
      <WModernButton controller={adoreController} />
      {game.religion.religionUpgrades.map((upgr) => (
        <React.Fragment key={upgr.name}>
          <WStackableButton
            controller={religionController}
            options={{ id: upgr.name }}
          />
          {upgr.name == "transcendence" && (
            <WModernButton controller={transcendController} />
          )}
        </React.Fragment>
      ))}
    </WPanel>
  );
};

export default WOrderOfTheSunPanel;
