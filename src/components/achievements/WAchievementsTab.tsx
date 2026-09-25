import clsx from "clsx";
import * as React from "react";

import { useUiUpdate } from "../hooks";
import WPanel from "../WPanel";

interface FurColorAndVariety {
  color?: string;
  variety?: string;
}

interface BadgeRowView {
  name: string;
  unlocked: boolean;
  title: string;
  description: string;
  /** Set only for the fantasticFurColor badge while unlocked. */
  furColor?: FurColorAndVariety;
}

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

const WAchievementsTab: React.FC = () => {
  useUiUpdate(() => game.ui.activeTabId === "Achievements");

  return (
    <>
      <WPanel
        manager={game.achievements}
        title={$I("achievements.panel.label")}
      >
        {buildAchievementsBlock(game)}
      </WPanel>
      <WPanel manager={game.achievements} title={$I("badges.panel.label")}>
        {buildBadgesBlock(game)}
      </WPanel>
    </>
  );
};

function buildAchievementsBlock(game: GamePage) {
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
      unlocked: ach.unlocked,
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
    <div>
      <div className="achievement-header">
        {header}
        <span className="star">{starsText}</span>
      </div>
      <div>
        {rows.map((row) => (
          <span
            key={row.name}
            className={clsx(
              "achievement",
              row.unlocked && ["unlocked", row.unethical && "unethical"],
              row.star?.unlocked && "starUnlocked",
            )}
            title={row.unlocked ? row.description : "???"}
          >
            {row.unlocked ? row.title : "???"}
            {row.star ? (
              <div
                className="star"
                title={row.star.unlocked ? row.star.description : "???"}
              >
                {row.star.unlocked ? "★" : "☆"}
              </div>
            ) : null}
          </span>
        ))}
      </div>
    </div>
  );
}

function buildBadgesBlock(game: GamePage) {
  let totalBadges = 0;
  let completedBadges = 0;
  const rows: BadgeRowView[] = [];
  for (const badge of game.achievements.badges) {
    if (badge.fullyHidden) {
      continue;
    }
    totalBadges++;
    if (badge.unlocked) {
      completedBadges++;
    }
    rows.push({
      name: badge.name,
      unlocked: badge.unlocked,
      title: badge.title,
      description: badge.description,
      furColor:
        badge.unlocked && badge.name == "fantasticFurColor"
          ? getLeaderFurColorAndVariety(game)
          : undefined,
    });
  }

  const header = $I("badges.header", [completedBadges, totalBadges]);

  return (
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
}

function* furColorClasses(row: BadgeRowView): IterableIterator<string> {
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

function getLeaderFurColorAndVariety(game: GamePage): FurColorAndVariety {
  const leader = game.village.leader;
  if (!leader) {
    return {};
  }

  if (
    !game.religion.getPact("fractured").val ||
    !game.getFeatureFlag("MAUSOLEUM_PACTS")
  ) {
    return getFurColorAndVariety(leader.color, leader.variety);
  }

  return getFurColorAndVariety(leader.fakeColor, leader.fakeVariety);
}

function getFurColorAndVariety(
  colorIndex?: number,
  varietyIndex?: number,
): FurColorAndVariety {
  const Kitten = com.nuclearunicorn.game.village.Kitten;
  const colors = Kitten.colors;
  const varieties = Kitten.varieties;
  return {
    color:
      colorIndex && colors[colorIndex + 1]
        ? colors[colorIndex + 1].color
        : undefined,
    variety:
      varietyIndex && varieties[varietyIndex + 1]
        ? varieties[varietyIndex + 1].style
        : undefined,
  };
}

declare global {
  interface Window {
    WAchievementsTab: typeof WAchievementsTab;
  }
}

window.WAchievementsTab = WAchievementsTab;

export default WAchievementsTab;
