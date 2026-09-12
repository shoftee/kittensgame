import * as React from "react";

interface WTooltipContentProps {
  /** The node the shared #tooltip attaches to for this component's lifetime. */
  target: React.RefObject<HTMLElement | null>;
  top?: number;
  left?: number;
  /** Latest payload, read fresh on every show and per-tick refresh. */
  children: TooltipPayload | (() => TooltipPayload);
}

/**
 * Renders nothing; the children are the tooltip payload, shown in the shared
 * #tooltip when the target is hovered. Attaches once per mount. The payload
 * is kept in a ref rather than an effect dependency because attaching is not
 * undoable — a changed payload must reach the already-attached provider, not
 * trigger a second attach.
 */
const WTooltipContent: React.FC<WTooltipContentProps> = ({
  target,
  top = 0,
  left = 0,
  children,
}) => {
  const payloadRef = React.useRef(children);
  payloadRef.current = children;

  React.useEffect(() => {
    if (!target.current) {
      return;
    }
    game.ui.attachTooltip(target.current, top, left, () =>
      typeof payloadRef.current === "function"
        ? payloadRef.current()
        : payloadRef.current,
    );
  }, [target]);

  return null;
};

export default WTooltipContent;
