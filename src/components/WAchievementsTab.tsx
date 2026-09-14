import * as React from "react";
import clsx from "clsx";

import WPanel from "./WPanel";
import useRegisteredPanel from "./useRegisteredPanel";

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

const WAchievementsTab: React.FC = () => {
  const [, forceUpdate] = React.useReducer((x) => x + 1, 0);

  React.useEffect(() => {
    const handle = subscribe("ui/update", () => forceUpdate());
    return () => {
      unsubscribe(handle);
    };
  }, []);

  const achievementsPanel = useRegisteredPanel(
    game.achievements,
    $I("achievements.panel.label"),
  );
  const badgesPanel = useRegisteredPanel(
    game.achievements,
    $I("badges.panel.label"),
  );

  // Mirrors Panel.collapse: the panel object owns its runtime collapsed
  // flag, and onToggle lets the manager's registerPanel hook mirror it
  // into panelData so re-created panels restore their state.
  const collapsePanel = (panel: Panel, collapsed: boolean) => () => {
    panel.collapsed = collapsed;
    panel.onToggle(collapsed);
    forceUpdate();
  };

  return (
    <>
      <WPanel
        title={$I("achievements.panel.label")}
        collapsed={achievementsPanel.collapsed}
        onToggle={collapsePanel(
          achievementsPanel,
          !achievementsPanel.collapsed,
        )}
      >
        {buildAchievementsBlock(game)}
      </WPanel>
      <WPanel
        title={$I("badges.panel.label")}
        collapsed={badgesPanel.collapsed}
        onToggle={collapsePanel(badgesPanel, !badgesPanel.collapsed)}
      >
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
  const rows = [];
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
      hasStar,
      starUnlocked: hasStar ? !!ach.starUnlocked : false,
      starDescription: hasStar ? ach.starDescription || "" : "",
    });
  }

  const header = $I("achievements.header", [
    completedAchievements,
    totalAchievements,
  ]);
  const starsText =
    "&#9733;".repeat(completedStars) +
    "&#9734;".repeat(totalStars - completedStars);

  return (
    <div>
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
