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

  const onAction = () => {
    if (game.isReadOnly()) {
      return;
    }
    if (domNodeRef.current) {
      const btnNode = jQuery(domNodeRef.current);
      btnNode.animate({ opacity: 0.5 }, 70, () => {
        btnNode.animate({ opacity: 1.0 }, 70);
      });
    }
    onClick();
  };

  return (
    <div
      ref={domNodeRef}
      tabIndex={0}
      aria-description={description}
      className="btn nosel modern"
      style={{ position: "relative", display: visible ? "block" : "none" }}
      onClick={onAction}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          onAction();
        }
      }}
    >
      <div className="btnContent" title="">
        <span className="btnTitle" dangerouslySetInnerHTML={{ __html: name }} />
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
