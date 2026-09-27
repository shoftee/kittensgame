import * as React from "react";

import { usePerMount } from "../hooks";
import WPanel from "../WPanel";
import WStackableButton from "./WStackableButton";
import WModernButton from "./WModernButton";

const WOrderOfTheSunPanel: React.FC = () => {
  const religionController = usePerMount(
    () => new com.nuclearunicorn.game.ui.ReligionBtnController(game),
  );
  const praiseController = usePerMount(
    () => new com.nuclearunicorn.game.ui.PraiseBtnController(game),
  );
  const adoreController = usePerMount(
    () => new com.nuclearunicorn.game.ui.ResetFaithBtnController(game),
  );
  const transcendController = usePerMount(
    () => new com.nuclearunicorn.game.ui.TranscendBtnController(game),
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
      <WModernButton
        controller={praiseController}
        options={{
          name: $I("religion.praiseBtn.label"),
          description: $I("religion.praiseBtn.desc"),
          handler: () => {
            game.religion.praise();
          },
        }}
      />
      <WModernButton
        controller={adoreController}
        options={{
          name: $I("religion.adoreBtn.label"),
          description: $I("religion.adoreBtn.desc"),
          handler: () => {
            game.religion.resetFaith(1.01, true);
          },
        }}
      />
      {game.religion.religionUpgrades.map((upgr) => (
        <React.Fragment key={upgr.name}>
          <WStackableButton
            controller={religionController}
            options={{ id: upgr.name }}
          />
          {upgr.name == "transcendence" && (
            <WModernButton
              controller={transcendController}
              options={{
                name: $I("religion.transcendBtn.label"),
                description: $I("religion.transcendBtn.desc"),
                handler: () => {
                  game.religion.transcend();
                  const transcendenceLevel = game.religion.transcendenceTier;
                  for (const upgrade of game.religion.transcendenceUpgrades) {
                    const check =
                      !upgrade.evaluateLocks || upgrade.evaluateLocks(game);
                    if (check && transcendenceLevel >= upgrade.tier!) {
                      upgrade.unlocked = true;
                    }
                  }
                },
              }}
            />
          )}
        </React.Fragment>
      ))}
    </WPanel>
  );
};

export default WOrderOfTheSunPanel;
