import clsx from "clsx";
import * as React from "react";

import WTooltipContent from "../WTooltipContent";

interface WToolbarIconContainerProps {
  getTooltip?: () => TooltipPayload;
  className?: string;
  children?: React.ReactNode;
}

// The wrapper for a single toolbar status icon. Attaches the hover tooltip
// (shared #tooltip) once the icon is mounted.
const WToolbarIconContainer: React.FC<WToolbarIconContainerProps> = ({
  getTooltip,
  className,
  children,
}) => {
  const containerRef = React.useRef<HTMLDivElement>(null);

  return (
    <div ref={containerRef} className={clsx("toolbarIcon", className)}>
      {children}
      {getTooltip && (
        <WTooltipContent target={containerRef} left={100}>
          {getTooltip}
        </WTooltipContent>
      )}
    </div>
  );
};

export default WToolbarIconContainer;
