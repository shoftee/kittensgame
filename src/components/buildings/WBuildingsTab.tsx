import clsx from "clsx";
import * as React from "react";

import {
  ForceUpdateProvider,
  useContextForceUpdate,
} from "../ForceUpdateContext";
import { usePerMount, useUiUpdate } from "../hooks";
import WButton, { buildTogglableSegmentLists, withFeedback } from "../WButton";

const AGGREGATE_GROUPS = ["all", "available", "allEnabled", "togglable", "iw"];

const hasVisibleBuildings = (group: BuildingGroup): boolean =>
  !group.buildings.length ||
  group.buildings.some((name) => game.bld.get(name).unlocked);

interface WCoreButtonProps {
  model: ButtonModel<ButtonOptions> & { x100Link?: ButtonSegmentModel };
  controller:
    | classes.game.ui.GatherCatnipButtonController
    | classes.game.ui.RefineCatnipButtonController;
}

const WCoreButton: React.FC<WCoreButtonProps> = ({ model, controller }) => {
  const forceUpdate = useContextForceUpdate();

  const segments: ButtonSegmentModel[] = [];
  if (model.x100Link) {
    segments.push(withFeedback(model.x100Link, forceUpdate));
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

interface WBuildingButtonProps {
  model: BuildingBtnModel;
  controller: classes.ui.btn.BuildingBtnModernController;
}

const WBuildingButton: React.FC<WBuildingButtonProps> = ({
  model,
  controller,
}) => {
  const forceUpdate = useContextForceUpdate();

  const segments: Array<ButtonSegmentModel | ButtonSegmentModel[]> = [];
  if (model.showSellLink) {
    segments.push({
      title: $I("btn.sell.minor"),
      handler: (event) => {
        controller.sell(event, model);
        forceUpdate();
      },
      tooltipPayload: () => ButtonModernHelper.getSellTooltip(game, model),
    });
  }
  segments.push(...buildTogglableSegmentLists(model, controller, forceUpdate));
  if (model.togglableOnOffLink) {
    segments.push(withFeedback(model.togglableOnOffLink, forceUpdate));
  }
  if (model.toggleAutomationLink) {
    segments.push(withFeedback(model.toggleAutomationLink, forceUpdate));
  }
  if (model.stageLinks) {
    segments.push(
      ...model.stageLinks.map((segment) => withFeedback(segment, forceUpdate)),
    );
  }

  return (
    <WButton
      model={model}
      className={clsx(
        model.showSellLink && "hasSellLink",
        model.hasSellLink &&
          (model.metadata.val > 9 || model.metadata.name.length > 10) &&
          "small-text",
        (model.togglable || model.togglableOnOffLink) &&
          model.metadata.on > 0 &&
          (model.metadata.lackResConvert ? "bldlackResConvert" : "bldEnabled"),
      )}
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

const WBuildingsTab: React.FC = () => {
  const forceUpdate = useUiUpdate(() => game.ui.activeTabId === "Bonfire");
  const [selectedGroup, selectGroup] = React.useState<string | null>(null);

  const gatherController = usePerMount(
    () => new classes.game.ui.GatherCatnipButtonController(game),
  );
  const refineController = usePerMount(
    () => new classes.game.ui.RefineCatnipButtonController(game),
  );
  const buildingController = usePerMount(
    () => new classes.ui.btn.BuildingBtnModernController(game),
  );
  const stagingController = usePerMount(
    () => new classes.ui.btn.StagingBldBtnController(game),
  );

  const groups = game.bld.getBuildingGroups(true);
  const activeGroup = selectedGroup ?? groups[0].name;

  const twoRows = activeGroup === "all" || activeGroup === "iw";
  const isAggregate = AGGREGATE_GROUPS.includes(activeGroup);

  const sequence: React.ReactNode[] = [];
  if (isAggregate) {
    const isEnriched = game.workshop.get("advancedRefinement").researched;
    const gatherModel = gatherController.fetchModel({
      name: $I("buildings.gatherCatnip.label"),
      description: $I("buildings.gatherCatnip.desc"),
      twoRow: twoRows,
    });
    const refineModel = refineController.fetchModel({
      name: $I("buildings.refineCatnip.label"),
      description: $I("buildings.refineCatnip.desc"),
      handler: () => {
        game.bld.refineCatnip();
      },
      prices: [{ name: "catnip", val: isEnriched ? 50 : 100 }],
      twoRow: twoRows,
    });
    sequence.push(
      <WCoreButton
        key="gather"
        model={gatherModel}
        controller={gatherController}
      />,
      <WCoreButton
        key="refine"
        model={refineModel}
        controller={refineController}
      />,
    );
  }

  const activeGroups = isAggregate
    ? groups.filter(
        (group) => !(activeGroup === "iw" && group.name === "population"),
      )
    : groups.filter((group) => group.name === activeGroup);

  for (const name of game.bld.unrollBuildingGroups(activeGroups)) {
    const ext = game.bld.getBuildingExt(name);
    if (!ext) {
      continue;
    }
    const building = ext.getMeta();
    const controller = building.stages ? stagingController : buildingController;
    const model = controller.fetchModel({
      name: building.label,
      description: building.description,
      building: building.name,
      type: "buildings",
      twoRow: twoRows,
    });

    if (activeGroup === "available" && model.resourceIsLimited) {
      continue;
    }
    if (activeGroup === "allEnabled" && !model.enabled) {
      continue;
    }
    if (activeGroup === "togglable" && !model.togglable) {
      continue;
    }
    if (!model.visible) {
      continue;
    }

    sequence.push(
      <WBuildingButton
        key={building.name}
        model={model}
        controller={controller}
      />,
    );
  }

  return (
    <ForceUpdateProvider forceUpdate={forceUpdate}>
      <div className="bldTopContainer">
        {groups.map((group, i) => {
          const visible = hasVisibleBuildings(group);
          return (
            <React.Fragment key={group.name}>
              {i !== 0 && (
                <span style={{ display: visible ? undefined : "none" }}>
                  {" \u00B7 "}
                </span>
              )}
              <a
                href="#"
                style={{
                  display: visible ? undefined : "none",
                  whiteSpace: "nowrap",
                }}
                className={group.name === activeGroup ? "activeTab" : undefined}
                onClick={() => {
                  selectGroup(group.name);
                }}
              >
                {group.title}
              </a>
            </React.Fragment>
          );
        })}
        <div className="bldGroupContainer">
          {twoRows ? (
            <table cellPadding="0" cellSpacing="0" style={{ width: "100%" }}>
              <tbody>
                <tr>
                  <td style={{ verticalAlign: "top" }}>
                    {sequence.filter((_, i) => i % 2 === 0)}
                  </td>
                  <td style={{ verticalAlign: "top" }}>
                    {sequence.filter((_, i) => i % 2 === 1)}
                  </td>
                </tr>
              </tbody>
            </table>
          ) : (
            sequence
          )}
        </div>
      </div>
    </ForceUpdateProvider>
  );
};

declare global {
  interface Window {
    WBuildingsTab: typeof WBuildingsTab;
  }
}

window.WBuildingsTab = WBuildingsTab;

export default WBuildingsTab;
