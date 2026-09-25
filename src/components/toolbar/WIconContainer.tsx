import clsx from "clsx";
import * as React from "react";

import WTooltipContent from "../WTooltipContent";

interface WIconContainerProps {
  getTooltip?: () => TooltipPayload;
  className?: string;
  children?: React.ReactNode;
}

// The wrapper for a single toolbar status icon. Attaches the hover tooltip
// (shared #tooltip) once the icon is mounted.
const WIconContainer: React.FC<WIconContainerProps> = ({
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

export default WIconContainer;
