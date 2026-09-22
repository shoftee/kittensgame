import * as React from "react";

import { useContextForceUpdate } from "./ForceUpdateContext";
import { usePerMount } from "./hooks";
import WButton from "./WButton";
import WPanel from "./WPanel";

interface WZebraUpgradeButtonProps {
  id: string;
  controller: com.nuclearunicorn.game.ui.ZebraUpgradeButtonController;
}

const WZebraUpgradeButton: React.FC<WZebraUpgradeButtonProps> = ({
  id,
  controller,
}) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel({ id });

  return (
    <WButton
      model={model}
      onAction={(event) => {
        const result = controller.buyItem(model, event);
        if (result.itemBought) {
          forceUpdate();
        }
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
    />
  );
};

const WWorkshopZebraUpgradesPanel: React.FC = () => {
  const controller = usePerMount(
    () => new com.nuclearunicorn.game.ui.ZebraUpgradeButtonController(game),
  );

  const zebraWorkshopVal =
    game.bld.getBuildingExt("zebraWorkshop")?.meta.val ?? 0;
  if (zebraWorkshopVal <= 0) {
    return null;
  }

  return (
    <WPanel
      manager={game.workshop}
      title={$I("workshop.zebraUpgradesPanel.label")}
    >
      {game.workshop.zebraUpgrades.map((zebraUpgrade) => (
        <WZebraUpgradeButton
          key={zebraUpgrade.name}
          id={zebraUpgrade.name}
          controller={controller}
        />
      ))}
    </WPanel>
  );
};

export default WWorkshopZebraUpgradesPanel;
