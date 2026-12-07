import * as React from "react";

interface WTooltipProps {
  /** The icon/trigger element rendered above the tooltip content. */
  body?: React.ReactNode;
  tabIndex?: number;
  children?: React.ReactNode;
}

/**
 * Hover tooltip: renders `body` (or a default "?" icon) and toggles a content
 * bubble on mouse-over/out. Enter toggles the bubble while the block itself
 * has keyboard focus (the classic onKeyDown behavior, preserved as-is).
 */
const WTooltip = function WTooltip({
  body,
  tabIndex = 0,
  children,
}: WTooltipProps) {
  const [showTooltip, setShowTooltip] = React.useState(false);

  return (
    <div
      tabIndex={tabIndex}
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

window.WTooltip = WTooltip;

export default WTooltip;
