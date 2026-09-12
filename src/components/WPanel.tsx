import * as React from "react";
import clsx from "clsx";

interface WPanelProps {
  title: string;
  collapsed: boolean;
  onToggle: () => void;
  /** Renders the `hidden` attribute; the node stays mounted. */
  visible?: boolean;
  children?: React.ReactNode;
}

const WPanel: React.FC<WPanelProps> = ({
  title,
  collapsed,
  onToggle,
  visible = true,
  children,
}) => {
  return (
    <div className="panelContainer" hidden={!visible}>
      <div
        className={clsx("toggle", collapsed && "collapsed")}
        tabIndex={0}
        style={{ float: "right" }}
        onClick={onToggle}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            onToggle();
          }
        }}
      >
        {collapsed ? "+" : "-"}
      </div>
      <div className="title">{title}</div>
      <div className="container" hidden={collapsed}>
        {children}
      </div>
    </div>
  );
};

export default WPanel;
