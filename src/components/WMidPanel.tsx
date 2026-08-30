import * as React from "react";

import WTooltip from "./WTooltip";

declare global {
  interface Window {
    WMidPanel: React.ComponentType<{ game: Game }>;
  }
}

/**
 * The mid-column header panel: a question-mark icon whose tooltip explains
 * the building buy/sell modifiers.
 */
const WMidPanel: React.ComponentType<{ game: Game }> = () => (
  <WTooltip body={<div className="svg-icon question-mark" />}>
    <span dangerouslySetInnerHTML={{ __html: $I("mid.buildings.tip") }} />
  </WTooltip>
);

window.WMidPanel = WMidPanel;

export default WMidPanel;
