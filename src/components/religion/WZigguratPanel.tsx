import * as React from "react";

import { usePerMount } from "../hooks";
import WPanel from "../WPanel";
import WStackableButton from "./WStackableButton";
import WTransformButton from "./WTransformButton";
import WRefineTearsButton from "./WRefineTearsButton";

const WZigguratPanel: React.FC = () => {
  const zigguratController = usePerMount(
    () => new com.nuclearunicorn.game.ui.ZigguratBtnController(game),
  );
  const alicornsController = usePerMount(
    () => new classes.ui.religion.SacrificeAlicornsBtnController(game),
  );
  const refineTearsController = usePerMount(
    () =>
      new classes.ui.religion.RefineTearsBtnController(game, {
        updateVisible(model) {
          model.visible = Boolean(
            this.game.religion.getZU("blackPyramid")!.unlocked,
          );
        },
      }),
  );
  const refineTCController = usePerMount(
    () => new classes.ui.religion.RefineTCBtnController(game),
  );

  if (game.bld.get("ziggurat").on <= 0) {
    return null;
  }

  return (
    <WPanel manager={game.religion} title={$I("religion.panel.ziggurat.label")}>
      <WTransformButton controller={game.religion.unicornSacController} />
      <WTransformButton controller={alicornsController} />
      <WRefineTearsButton controller={refineTearsController} />
      <WTransformButton controller={refineTCController} />
      {game.religion.zigguratUpgrades.map((upgr) => (
        <WStackableButton
          key={upgr.name}
          controller={zigguratController}
          options={{ id: upgr.name }}
        />
      ))}
    </WPanel>
  );
};

export default WZigguratPanel;
