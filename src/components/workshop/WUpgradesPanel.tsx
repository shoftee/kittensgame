import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";
import WPanel from "../WPanel";
import { UpgradeButtonController } from "./UpgradeButtonController";

interface WUpgradeButtonProps {
  id: WorkshopUpgradeName;
  controller: UpgradeButtonController;
}

const WUpgradeButton: React.FC<WUpgradeButtonProps> = ({ id, controller }) => {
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

const WUpgradesPanel: React.FC = () => {
  const controller = usePerMount(() => new UpgradeButtonController(game));

  return (
    <WPanel manager={game.workshop} title={$I("workshop.upgradePanel.label")}>
      {game.workshop.upgrades.map((upgrade) => (
        <WUpgradeButton
          key={upgrade.name}
          id={upgrade.name}
          controller={controller}
        />
      ))}
    </WPanel>
  );
};

export default WUpgradesPanel;
