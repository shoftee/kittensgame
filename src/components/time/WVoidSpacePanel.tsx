import React from "react";
import clsx from "clsx";
import { usePerMount, useForceUpdate } from "../hooks";
import WPanel from "../WPanel";
import WButton, {
  buildTogglableSegmentLists,
  withFeedbackAll,
} from "../WButton";

const WFixCryochamberButton: React.FC = () => {
  const forceUpdate = useForceUpdate();
  const controller = usePerMount(
    () => new classes.ui.time.FixCryochamberBtnController(game),
  );

  const model = controller.fetchModel({
    name: $I("time.fixCryochambers.label"),
    description: $I("time.fixCryochambers.desc"),
  });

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

const WVoidSpaceUpgradeButton: React.FC<{ id: string }> = ({ id }) => {
  const forceUpdate = useForceUpdate();
  const controller = usePerMount(
    () => new classes.ui.time.VoidSpaceBtnController(game),
  );

  const model = controller.fetchModel({ id });

  const segments: Array<ButtonSegmentModel | ButtonSegmentModel[]> = [
    ...buildTogglableSegmentLists(model, controller),
  ];
  if (model.toggleAutomationLink) {
    segments.push(model.toggleAutomationLink);
  }

  return (
    <WButton
      model={model}
      className={clsx(model.togglable && model.metadata.on > 0 && "bldEnabled")}
      onAction={(event) => {
        const result = controller.buyItem(model, event);
        if (result.itemBought) {
          forceUpdate();
        }
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
      segments={withFeedbackAll(segments, forceUpdate)}
    />
  );
};

const WVoidSpacePanel: React.FC = () => {
  const hasVoidSpace =
    game.science.get("voidSpace").researched ||
    (game.time.getVSU("usedCryochambers")?.val ?? 0) > 0;

  return (
    <WPanel
      manager={game.time}
      title={$I("science.voidSpace.label")}
      visible={hasVoidSpace}
    >
      <div>
        <WFixCryochamberButton />
        {game.time.voidspaceUpgrades.map((meta) => (
          <WVoidSpaceUpgradeButton key={meta.name} id={meta.name} />
        ))}
      </div>
    </WPanel>
  );
};

export default WVoidSpacePanel;
