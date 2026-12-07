import * as React from "react";

import WTooltip from "./WTooltip";

declare global {
  interface Window {
    WMidPanel: React.FC;
  }
}

const WMidPanel: React.FC = () => (
  <WTooltip body={<div className="svg-icon question-mark" />}>
    <span dangerouslySetInnerHTML={{ __html: $I("mid.buildings.tip") }} />
  </WTooltip>
);

window.WMidPanel = WMidPanel;

export default WMidPanel;
