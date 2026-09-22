import React from "react";
import clsx from "clsx";
import { usePerMount, useForceUpdate } from "./hooks";
import WPanel from "./WPanel";
import WButton, { buildTogglableLinkLists, withFeedback } from "./WButton";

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

  const links = [
    model.tenErasLink,
    model.previousCycleLink,
    model.nextCycleLink,
  ];
  if (model.customLink) {
    links.push(model.customLink);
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
      links={links}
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

  const links: ButtonLinkModel[] = [
    { ...model.useAllLink, cssClass: "rightestLink" },
  ];
  if (model.customLink) {
    links.push(model.customLink);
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
      links={links}
    />
  );
};

const WChronoforgeUpgradeButton: React.FC<{ id: string }> = ({ id }) => {
  const forceUpdate = useForceUpdate();
  const controller = usePerMount(
    () => new classes.ui.time.ChronoforgeBtnController(game),
  );

  const model = controller.fetchModel({ id });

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
      links={[
        ...buildTogglableLinkLists(model, controller, forceUpdate),
        ...(model.toggleAutomationLink
          ? [withFeedback(model.toggleAutomationLink, forceUpdate)]
          : []),
      ]}
    />
  );
};

const WTimeChronoforgePanel: React.FC = () => {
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

export default WTimeChronoforgePanel;
