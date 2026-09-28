import * as React from "react";
import clsx from "clsx";

interface WFastLinkProps {
  id: string;
  label: string;
  display: boolean;
  visible?: boolean;
  count?: number;
  section?: boolean;
  onClick: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}

declare global {
  interface Window {
    WFastLink: React.FC<WFastLinkProps>;
  }
}

const WFastLink: React.FC<WFastLinkProps> = ({
  id,
  label,
  display,
  visible,
  count,
  section,
  onClick,
}) => {
  return (
    <div
      id={id}
      className={clsx(
        "pin-link",
        section && "sidebar-section",
        !display && "hidden",
        visible === false && "invisible",
      )}
    >
      <a href="#" onClick={onClick}>
        {label}
        {count === undefined ? null : (
          <>
            {" ("}
            <span id={`${id}Count`} className="pin-link-quantity">
              {game.getDisplayValueExt(count, false, false, 0)}{" "}
              {count === 1 ? $I("left.hunt.time") : $I("left.hunt.times")}
            </span>
            {")"}
          </>
        )}
      </a>
    </div>
  );
};

window.WFastLink = WFastLink;

export default WFastLink;
