import clsx from "clsx";
import React from "react";

import WTooltipContent from "./WTooltipContent";

/**
 * Plain action button: a label, a static description tooltip, visibility
 * and a click handler. The classic ButtonController/WButton path is only
 * worth its keep for buttons that reuse shared machinery (prices, effect
 * tooltips); these carry none of it.
 */
const WActionButton: React.FC<{
  name: string;
  description: string;
  visible?: boolean;
  onClick: () => void;
}> = ({ name, description, visible = true, onClick }) => {
  const domNodeRef = React.useRef<HTMLDivElement>(null);
  const [clicked, setClicked] = React.useState(false);

  const onAction = () => {
    if (game.isReadOnly()) {
      return;
    }
    setClicked(true);
    onClick();
  };

  return (
    <div
      ref={domNodeRef}
      tabIndex={0}
      aria-description={description}
      className={clsx(
        "btn",
        "nosel",
        "modern",
        clicked && "clicked",
        !visible && "hidden",
      )}
      style={{ position: "relative" }}
      onAnimationEnd={() => setClicked(false)}
      onClick={onAction}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          onAction();
        }
      }}
    >
      <div className="btnContent" title="">
        <div className="btnTitle" dangerouslySetInnerHTML={{ __html: name }} />
      </div>
      <WTooltipContent target={domNodeRef} left={300}>
        <div className="tooltip-inner">
          <div
            className="desc"
            dangerouslySetInnerHTML={{ __html: description }}
          />
        </div>
      </WTooltipContent>
    </div>
  );
};

export default WActionButton;
