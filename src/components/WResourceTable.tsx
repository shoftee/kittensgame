import * as React from "react";
import WTooltip from "./WTooltip";
import clsx from "clsx";

interface WResourceTableProps {
  resources: { [name: string]: GameResource };
  reqRes: string[];
}

interface WResourceRowProps {
  resource: GameResource;
  isEditMode: boolean;
  isRequired: boolean;
  showHiddenResources: boolean;
  isTemporalParadox: boolean;
}

declare global {
  interface Window {
    WResourceTable: React.FC<WResourceTableProps>;
    WResourceRow: React.ComponentType<WResourceRowProps>;
  }
}

const WResourceTable: React.FC<WResourceTableProps> = ({
  resources,
  reqRes,
}) => {
  const [isEditMode, setIsEditMode] = React.useState(false);
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  const resRows: React.ReactNode[] = [];
  for (const name in resources) {
    const res = resources[name];
    const isRequired = reqRes.indexOf(res.name) >= 0;
    resRows.push(
      React.createElement(window.WResourceRow, {
        resource: res,
        isEditMode,
        isRequired,
        showHiddenResources: game.resPool.showHiddenResources,
        isTemporalParadox: game.calendar.day < 0,
      }),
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
          <WTooltip
            body={<div className="svg-icon question-mark" />}
            tabindex={1}
          >
            {$I("left.resources.tip")}
          </WTooltip>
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
