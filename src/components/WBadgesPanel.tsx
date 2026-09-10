import * as React from "react";
import clsx from "clsx";

import type {
  BadgeRowView,
  BadgesPanelView,
} from "../models/achievements-view";

const WBadgesPanel: React.FC<BadgesPanelView> = ({ header, rows }) => (
  <div className="badges-container">
    <div className="achievement-header">{header}</div>
    {rows.map((row) => (
      <span
        key={row.name}
        className={clsx(
          "achievement",
          "badge",
          row.unlocked && "unlocked",
          ...furColorClasses(row),
        )}
        title={row.unlocked ? row.description : "???"}
      >
        {row.unlocked ? row.title : "???"}
      </span>
    ))}
  </div>
);

function* furColorClasses(row: BadgeRowView) {
  if (!row.furColor) {
    return;
  }

  if (row.furColor.color || row.furColor.variety) {
    yield "name";
  }

  if (row.furColor.color) {
    yield `color-${row.furColor.color}`;
  }
  if (row.furColor.variety) {
    yield `variety-${row.furColor.variety}`;
  }
}

declare global {
  interface Window {
    WBadgesPanel: React.FC<
      import("../models/achievements-view").BadgesPanelView
    >;
  }
}

window.WBadgesPanel = WBadgesPanel;

export default WBadgesPanel;
