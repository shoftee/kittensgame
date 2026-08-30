import * as React from "react";

interface WCollapsiblePanelProps {
  title: string;
  children?: React.ReactNode;
}

declare global {
  interface Window {
    WCollapsiblePanel: React.FC<WCollapsiblePanelProps>;
  }
}

const WCollapsiblePanel: React.FC<WCollapsiblePanelProps> = ({
  title,
  children,
}) => {
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  return (
    <div>
      <div>
        <div className="left">
          <a
            href="#!"
            className="link collapse"
            onClick={() => setIsCollapsed(!isCollapsed)}
            tabIndex={1}
            title={title}
          >
            {isCollapsed ? (
              ">(" + title + ")"
            ) : (
              <div className="svg-icon down" />
            )}
          </a>
        </div>
      </div>
      {isCollapsed ? null : children}
    </div>
  );
};

window.WCollapsiblePanel = WCollapsiblePanel;

export default WCollapsiblePanel;
