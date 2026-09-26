import React from "react";
import clsx from "clsx";
import { usePerMount, useForceUpdate } from "../hooks";
import WPanel from "../WPanel";
import WButton, {
  buildTogglableSegmentLists,
  withFeedbackAll,
} from "../WButton";

const WShatterButton: React.FC = () => {
  const forceUpdate = useForceUpdate();
  const controller = usePerMount(
    () => new classes.ui.time.ShatterTCBtnController(game),
  );

  const model = controller.fetchModel({
    name: $I("time.shatter.tc"),
    description: $I("time.shatter.tc.desc"),
    prices: [{ name: "timeCrystal", val: 1 }],
  });

  const segments = [
    model.tenErasLink,
    model.previousCycleLink,
    model.nextCycleLink,
  ];
  if (model.customLink) {
    segments.push(model.customLink);
  }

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
      segments={segments}
    />
  );
};

const WUseHeatButton: React.FC = () => {
  const forceUpdate = useForceUpdate();
  const controller = usePerMount(
    () => new classes.ui.time.UseHeatBtnController(game),
  );

  const model = controller.fetchModel({
    name: $I("time.use.heat"),
    description: $I("time.use.heat.desc"),
  });

  const segments: ButtonSegmentModel[] = [
    { ...model.useAllLink, cssClass: "rightestLink" },
  ];
  if (model.customLink) {
    segments.push(model.customLink);
  }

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
      segments={segments}
    />
  );
};

const WChronoforgeUpgradeButton: React.FC<{ id: string }> = ({ id }) => {
  const forceUpdate = useForceUpdate();
  const controller = usePerMount(
    () => new classes.ui.time.ChronoforgeBtnController(game),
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

const WChronoforgePanel: React.FC = () => {
  const hasChronoforge = game.workshop.get("chronoforge").researched;
  return (
    <WPanel
      manager={game.time}
      title={$I("workshop.chronoforge.label")}
      visible={hasChronoforge}
    >
      <div>
        <WShatterButton />
        <WUseHeatButton />
        {game.time.chronoforgeUpgrades.map((meta) => (
          <WChronoforgeUpgradeButton key={meta.name} id={meta.name} />
        ))}
      </div>
    </WPanel>
  );
};

export default WChronoforgePanel;
