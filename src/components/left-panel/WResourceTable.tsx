import * as React from "react";
import clsx from "clsx";

import WResourceRow from "./WResourceRow";
import WHoverHelp from "../WHoverHelp";

declare global {
  interface Window {
    WResourceTable: React.FC;
  }
}

const WResourceTable: React.FC = () => {
  const [isEditMode, setIsEditMode] = React.useState(false);
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  const resources: GameResource[] = [
    ...(game.resPool.resources as GameResource[]),
    ...(game.resPool.getPseudoResources() as GameResource[]),
  ];
  const highlightedResources = game.getRequiredResources(game.selectedBuilding);

  const resRows: React.ReactNode[] = [];
  for (const name in resources) {
    const res = resources[name];
    const isHighlighted = highlightedResources.indexOf(res.name) >= 0;
    resRows.push(
      <WResourceRow
        key={res.name}
        resource={res}
        isEditMode={isEditMode}
        isHighlighted={isHighlighted}
        showHiddenResources={game.resPool.showHiddenResources}
        isTemporalParadox={game.calendar.day < 0}
      />,
    );
  }

  return (
    <div aria-label="Regular resources">
      <div>
        <div className="res-toolbar left">
          <a
            href="#!"
            className="link collapse"
            onClick={() => setIsCollapsed(!isCollapsed)}
            tabIndex={1}
            title="Toggle resources"
          >
            {isCollapsed ? (
              ">(" + $I("left.resources") + ")"
            ) : (
              <div className="svg-icon down" />
            )}
          </a>
        </div>
        <div className="res-toolbar right">
          <a
            className={clsx("link", isEditMode && "toggled")}
            onClick={() => setIsEditMode(!isEditMode)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setIsEditMode(!isEditMode);
              }
            }}
            title="Resource settings"
            tabIndex={1}
          >
            <div className="svg-icon gear" />
          </a>
          <WHoverHelp
            body={<div className="svg-icon question-mark" />}
            tabIndex={1}
          >
            {$I("left.resources.tip")}
          </WHoverHelp>
        </div>
      </div>
      {!isCollapsed && (
        <div>
          {isEditMode && (
            <div style={{ textAlign: "right" }}>
              <a className="link" onClick={() => game.ui.zoomUp()}>
                {$I("left.font.inc")}
              </a>
              <a className="link" onClick={() => game.ui.zoomDown()}>
                {$I("left.font.dec")}
              </a>
            </div>
          )}
          <div className="res-table" role="grid">
            {resRows}
          </div>
        </div>
      )}
      {!isCollapsed && isEditMode && (
        <div className="res-toggle-hidden">
          <input
            type="checkbox"
            checked={game.resPool.showHiddenResources}
            onClick={(e) => {
              game.resPool.showHiddenResources = (
                e.target as HTMLInputElement
              ).checked;
            }}
            // Added because React complains about untracked checkboxes otherwise.
            // TODO(shoftee): address this at some point
            onChange={() => {}}
            style={{ display: "inline-block" }}
          />
          {$I("res.show.hidden")}
        </div>
      )}
    </div>
  );
};

window.WResourceTable = WResourceTable;

export default WResourceTable;
