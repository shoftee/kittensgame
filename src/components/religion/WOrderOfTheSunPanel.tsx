import * as React from "react";

import { usePerMount } from "../hooks";
import WPanel from "../WPanel";
import { OrderOfTheSunBtnController } from "./OrderOfTheSunBtnController";
import { ReligionBtnController } from "./ReligionBtnController";
import WStackableButton from "../WStackableButton";
import { TranscendBtnController } from "./TranscendBtnController";
import WModernButton from "./WModernButton";
import WWorshipActions from "./WWorshipActions";

const WOrderOfTheSunPanel: React.FC = () => {
  const ootsController = usePerMount(
    () => new OrderOfTheSunBtnController(game),
  );
  const religionController = usePerMount(() => new ReligionBtnController(game));
  const transcendController = usePerMount(
    () => new TranscendBtnController(game),
  );

  if (game.challenges.isActive("atheism")) {
    return null;
  }

  const stackableAfterTranscendence =
    game.religion.getRU("transcendence").upgrades?.religion ?? [];

  return (
    <WPanel
      manager={game.religion}
      title={$I("religion.panel.orderOfTheSun.label")}
    >
      <WWorshipActions />
      {game.religion.religionUpgrades.map((upgr) => (
        <React.Fragment key={upgr.name}>
          <WStackableButton
            controller={
              stackableAfterTranscendence.includes(upgr.name)
                ? ootsController
                : religionController
            }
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
