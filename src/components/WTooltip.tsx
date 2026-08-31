import * as React from "react";

interface WTooltipProps {
  /** The icon/trigger element rendered above the tooltip content. */
  body?: React.ReactNode;
  tabindex?: number;
  children?: React.ReactNode;
}

/**
 * Hover tooltip: renders `body` (or a default "?" icon) and toggles a content
 * bubble on mouse-over/out. Enter toggles the bubble while the block itself
 * has keyboard focus (the classic onKeyDown behavior, preserved as-is).
 */
const WTooltip = function WTooltip({
  body,
  tabindex,
  children,
}: WTooltipProps) {
  const [showTooltip, setShowTooltip] = React.useState(false);

  return (
    <div
      tabIndex={tabindex || 0}
      className="tooltip-block"
      onMouseOver={() => setShowTooltip(true)}
      onMouseOut={() => setShowTooltip(false)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          setShowTooltip(showTooltip ? false : true);
        }
      }}
    >
      {body || <div className="tooltip-icon">[?]</div>}
      {showTooltip ? <div className="tooltip-content">{children}</div> : null}
    </div>
  );
};

declare global {
  interface Window {
    WTooltip: typeof WTooltip;
  }
}

// Classic-script call sites (left.jsx's WLeftPanel) resolve the component
// through the global.
window.WTooltip = WTooltip;

export default WTooltip;
