import clsx from "clsx";
import * as React from "react";

import WPanel from "../WPanel";

interface AchievementStarView {
  unlocked: boolean;
  description: string;
}

interface AchievementRowView {
  name: string;
  unlocked: boolean;
  unethical: boolean;
  title: string;
  description: string;
  star?: AchievementStarView;
}

const WAchievementStar: React.FC<{ star?: AchievementStarView }> = ({
  star,
}) => {
  if (!star) {
    return null;
  }

  return (
    <div className="star" title={star.unlocked ? star.description : "???"}>
      {star.unlocked ? "★" : "☆"}
    </div>
  );
};

const WAchievementRow: React.FC<AchievementRowView> = ({
  unlocked,
  unethical,
  title,
  description,
  star,
}) => (
  <span
    className={clsx(
      "achievement",
      unlocked && ["unlocked", unethical && "unethical"],
      star?.unlocked && "starUnlocked",
    )}
    title={unlocked ? description : "???"}
  >
    {unlocked ? title : "???"}
    <WAchievementStar star={star} />
  </span>
);

const WAchievementsPanel: React.FC = () => {
  let totalAchievements = 0;
  let completedAchievements = 0;
  let completedStars = 0;
  let totalStars = 0;
  const rows: AchievementRowView[] = [];
  for (const ach of game.achievements.achievements) {
    if (!ach.unlocked && ach.hidden) {
      continue;
    }
    if (!ach.unethical) {
      totalAchievements++;
      if (ach.unlocked) {
        completedAchievements++;
      }
    }
    const hasStar = ach.starCondition != undefined;
    if (hasStar && !ach.unethical) {
      totalStars++;
      if (ach.starUnlocked) {
        completedStars++;
      }
    }
    rows.push({
      name: ach.name,
      unlocked: !!ach.unlocked,
      unethical: !!ach.unethical,
      title: ach.title,
      description: ach.description,
      star: hasStar
        ? {
            unlocked: !!ach.starUnlocked,
            description: ach.starDescription || "",
          }
        : undefined,
    });
  }

  const header = $I("achievements.header", [
    completedAchievements,
    totalAchievements,
  ]);
  const starsText =
    "★".repeat(completedStars) + "☆".repeat(totalStars - completedStars);

  return (
    <WPanel manager={game.achievements} title={$I("achievements.panel.label")}>
      <div>
        <div className="achievement-header">
          {header}
          <span className="star">{starsText}</span>
        </div>
        <div>
          {rows.map((row) => (
            <WAchievementRow key={row.name} {...row} />
          ))}
        </div>
      </div>
    </WPanel>
  );
};

export default WAchievementsPanel;
