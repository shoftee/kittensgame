import * as React from "react";
import clsx from "clsx";

import { useRegisteredPanel } from "./hooks";

interface WPanelProps {
  /** Owning tab manager; registers this shell's collapse state on it. */
  manager: TabManager;
  title: string;
  /** panelData key; defaults to the title. */
  registerKey?: string;
  /** Renders the `hidden` attribute; the node stays mounted. */
  visible?: boolean;
  children?: React.ReactNode;
}

const WPanel: React.FC<WPanelProps> = ({
  manager,
  title,
  registerKey,
  visible = true,
  children,
}) => {
  const panel = useRegisteredPanel(manager, registerKey ?? title);
  const [, forceUpdate] = React.useReducer((x) => x + 1, 0);

  const toggle = () => {
    panel.collapsed = !panel.collapsed;
    panel.onToggle(panel.collapsed);
    forceUpdate();
  };

  return (
    <div className="panelContainer" hidden={!visible}>
      <div
        className={clsx("toggle", panel.collapsed && "collapsed")}
        tabIndex={0}
        style={{ float: "right" }}
        onClick={toggle}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            toggle();
          }
        }}
      >
        {panel.collapsed ? "+" : "-"}
      </div>
      <div className="title">{title}</div>
      <div className="container" hidden={panel.collapsed}>
        {children}
      </div>
    </div>
  );
};

export default WPanel;
