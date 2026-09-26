import * as React from "react";

import WTooltipContent from "../WTooltipContent";

const WCraftEngineersHeader: React.FC = () => {
  const headerRef = React.useRef<HTMLDivElement>(null);
  if (!game.science.get("mechanization").researched) {
    return null;
  }

  return (
    <>
      <div
        className="craftEngineersHeader"
        style={{ cursor: "pointer" }}
        ref={headerRef}
      >
        {$I("workshop.craftPanel.header.freeEngineers") +
          ": " +
          game.village.getFreeEngineers() +
          " / " +
          game.village.getWorkerKittens("engineer")}
      </div>
      <WTooltipContent target={headerRef} top={5}>
        {$I("workshop.craftPanel.header.tooltip")}
      </WTooltipContent>
    </>
  );
};

export default WCraftEngineersHeader;
