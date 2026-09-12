import * as React from "react";
import clsx from "clsx";

interface WToolbarIconContainerProps {
  game: GamePage;
  getTooltip?: () => string;
  className?: string;
  children?: React.ReactNode;
}

// The wrapper for a single toolbar status icon. Attaches the hover tooltip
// (shared #tooltip via game.ui.attachTooltip) once the icon is mounted.
const WToolbarIconContainer: React.FC<WToolbarIconContainerProps> = ({
  game,
  getTooltip,
  className,
  children,
}) => {
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (getTooltip && containerRef.current) {
      game.ui.attachTooltip(containerRef.current, 0, 100, getTooltip);
    }
  }, [game, getTooltip]);

  return (
    <div ref={containerRef} className={clsx("toolbarIcon", className)}>
      {children}
    </div>
  );
};

export default WToolbarIconContainer;
