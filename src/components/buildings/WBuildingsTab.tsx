import clsx from "clsx";
import * as React from "react";

import BuildingData from "../../data/building-data";
import { ForceUpdateProvider } from "../ForceUpdateContext";
import { usePerMount, useUiUpdate } from "../hooks";
import { BuildingBtnModernController } from "./BuildingBtnModernController";
import { StagingBldBtnController } from "./StagingBldBtnController";
import WBuildingButton from "./WBuildingButton";
import WGatherButton from "./WGatherButton";
import WRefineButton from "./WRefineButton";

const FILTER_GROUPS: BuildingFilterName[] = [
  "all",
  "available",
  "allEnabled",
  "togglable",
  "iw",
];

const hasVisibleBuildings = (group: BuildingGroup): boolean =>
  !group.buildings.length ||
  group.buildings.some((name) => game.bld.get(name)?.unlocked);

const WBuildingsTab: React.FC = () => {
  const forceUpdate = useUiUpdate(() => game.ui.activeTabId === "Bonfire");
  const [selectedGroup, selectGroup] = React.useState<string | null>(null);

  const buildingController = usePerMount(
    () => new BuildingBtnModernController(game),
  );
  const stagingController = usePerMount(
    () => new StagingBldBtnController(game),
  );

  const groups: BuildingGroup[] = [
    ...FILTER_GROUPS.filter(
      (name) => name !== "iw" || (game.ironWill && game.scienceTab.visible),
    ).map((name) => ({
      name,
      title: BuildingData.getFilterTitle(name),
      buildings: [],
    })),
    ...BuildingData.getGroups(game),
  ];
  const activeGroup = selectedGroup ?? groups[0].name;

  const twoRows = activeGroup === "all" || activeGroup === "iw";
  const isAggregate = FILTER_GROUPS.some((name) => name === activeGroup);

  const sequence: React.ReactNode[] = [];
  if (isAggregate) {
    sequence.push(<WGatherButton key="gather" twoRow={twoRows} />);
    sequence.push(<WRefineButton key="refine" twoRow={twoRows} />);
  }

  const activeGroups = isAggregate
    ? groups.filter(
        (group) => !(activeGroup === "iw" && group.name === "population"),
      )
    : groups.filter((group) => group.name === activeGroup);

  const visibleNames = new Set(
    activeGroups.flatMap((group) => group.buildings),
  );

  for (const name of BuildingData.buildingsOrder) {
    if (!visibleNames.has(name)) {
      continue;
    }
    const ext = game.bld.getBuildingExt(name);
    if (!ext) {
      continue;
    }
    const building = ext.getMeta();
    const controller = building.stages ? stagingController : buildingController;
    const model = controller.fetchModel({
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
                <span className={!visible ? "hidden" : undefined}>{" · "}</span>
              )}
              <a
                href="#"
                className={clsx(
                  group.name === activeGroup && "activeTab",
                  !visible && "hidden",
                )}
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
            <table cellPadding="0" cellSpacing="0">
              <tbody>
                <tr>
                  <td>{sequence.filter((_, i) => i % 2 === 0)}</td>
                  <td>{sequence.filter((_, i) => i % 2 === 1)}</td>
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
export default WBuildingsTab;
