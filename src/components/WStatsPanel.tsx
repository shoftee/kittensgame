import * as React from "react";

import type { StatGroupView } from "../models/stats-view-model";

interface WStatsPanelProps {
  groups: StatGroupView[];
}

const WStatsPanel: React.FC<WStatsPanelProps> = ({ groups }) => (
  <div>
    {groups.map((group) => (
      <React.Fragment key={group.title}>
        <h1 dangerouslySetInnerHTML={{ __html: group.title }} />
        <table className="statTable">
          {group.stats.map((row) => (
            <tr key={row.name}>
              <td dangerouslySetInnerHTML={{ __html: row.title }} />
              <td dangerouslySetInnerHTML={{ __html: row.value }} />
            </tr>
          ))}
        </table>
      </React.Fragment>
    ))}
  </div>
);

declare global {
  interface Window {
    WStatsPanel: typeof WStatsPanel;
  }
}

window.WStatsPanel = WStatsPanel;

export default WStatsPanel;
