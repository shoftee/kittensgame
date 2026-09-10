import * as React from "react";
import clsx from "clsx";

import type { AchievementsPanelView } from "../models/achievements-view";

const WAchievementsPanel: React.FC<AchievementsPanelView> = ({
  header,
  completedStars,
  totalStars,
  rows,
}) => {
  const starsText =
    "&#9733;".repeat(completedStars) +
    "&#9734;".repeat(totalStars - completedStars);

  return (
    <>
      <div className="achievement-header">
        {header}
        <span
          className="star"
          dangerouslySetInnerHTML={{ __html: starsText }}
        />
      </div>
      <div>
        {rows.map((row) => (
          <span
            key={row.name}
            className={clsx(
              "achievement",
              row.unlocked && ["unlocked", row.unethical && "unethical"],
              row.starUnlocked && "starUnlocked",
            )}
            title={row.unlocked ? row.description : "???"}
          >
            {row.unlocked ? row.title : "???"}
            {row.hasStar ? (
              <div
                className="star"
                title={row.starUnlocked ? row.starDescription : "???"}
                dangerouslySetInnerHTML={{
                  __html: row.starUnlocked ? "&#9733;" : "&#9734;",
                }}
              />
            ) : null}
          </span>
        ))}
      </div>
    </>
  );
};

declare global {
  interface Window {
    WAchievementsPanel: React.FC<
      import("../models/achievements-view").AchievementsPanelView
    >;
  }
}

window.WAchievementsPanel = WAchievementsPanel;

export default WAchievementsPanel;
