import * as React from "react";
import clsx from "clsx";

interface WCraftTableProps {
  resources: { [name: string]: GameResource };
  reqRes: string[];
}

interface WCraftRowProps {
  resource: GameResource;
  isEditMode: boolean;
  isRequired: boolean;
}

declare global {
  interface Window {
    WCraftTable: React.FC<WCraftTableProps>;
    WCraftRow: React.ComponentType<WCraftRowProps>;
  }
}

const WCraftTable: React.FC<WCraftTableProps> = ({ resources, reqRes }) => {
  const [isEditMode, setIsEditMode] = React.useState(false);
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  const resRows: React.ReactNode[] = [];
  for (const name in resources) {
    const res = resources[name];
    if (!res.craftable) {
      continue;
    }
    const isRequired = reqRes.indexOf(res.name) >= 0;
    resRows.push(
      React.createElement(window.WCraftRow, {
        resource: res,
        isEditMode,
        isRequired,
      }),
    );
  }

  if (game.bld.get("workshop").on <= 0) {
    return null;
  }

  return (
    <div className="sidebar-section" aria-label="Craftable resources">
      <div>
        <div className="res-toolbar left">
          <a
            className="link collapse"
            onClick={() => setIsCollapsed(!isCollapsed)}
            tabIndex={1}
            title="Toggle craft"
          >
            {isCollapsed ? (
              ">(" + $I("left.craft") + ")"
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
            // Added because React complains about untracked checkboxes otherwise.
            // TODO(shoftee): address this at some point
            onChange={() => {}}
            tabIndex={1}
          >
            <div className="svg-icon gear" />
          </a>
        </div>
      </div>
      {isCollapsed ? null : (
        <div>
          <div className="res-table craftTable">{resRows}</div>
        </div>
      )}
    </div>
  );
};

window.WCraftTable = WCraftTable;

export default WCraftTable;
