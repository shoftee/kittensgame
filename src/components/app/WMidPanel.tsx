import * as React from "react";

import WHoverHelp from "../WHoverHelp";

declare global {
  interface Window {
    WMidPanel: React.FC;
  }
}

const WMidPanel: React.FC = () => (
  <WHoverHelp body={<div className="svg-icon question-mark" />}>
    <span dangerouslySetInnerHTML={{ __html: $I("mid.buildings.tip") }} />
  </WHoverHelp>
);

window.WMidPanel = WMidPanel;

export default WMidPanel;
