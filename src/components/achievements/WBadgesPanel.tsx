import clsx from "clsx";
import * as React from "react";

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

const WBadgeRow: React.FC<BadgeRowView> = ({
  unlocked,
  title,
  description,
  furColor,
}) => (
  <span
    className={clsx(
      "achievement",
      "badge",
      unlocked && "unlocked",
      ...furColorClasses(furColor),
    )}
    title={unlocked ? description : "???"}
  >
    {unlocked ? title : "???"}
  </span>
);

function* furColorClasses(
  furColor: FurColorAndVariety | undefined,
): IterableIterator<string> {
  if (!furColor) {
    return;
  }

  if (furColor.color || furColor.variety) {
    yield "name";
  }

  if (furColor.color) {
    yield `color-${furColor.color}`;
  }
  if (furColor.variety) {
    yield `variety-${furColor.variety}`;
  }
}

function getLeaderFurColorAndVariety(): FurColorAndVariety {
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

const WBadgesPanel: React.FC = () => {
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
      unlocked: !!badge.unlocked,
      title: badge.title,
      description: badge.description,
      furColor:
        badge.unlocked && badge.name == "fantasticFurColor"
          ? getLeaderFurColorAndVariety()
          : undefined,
    });
  }

  const header = $I("badges.header", [completedBadges, totalBadges]);

  return (
    <WPanel manager={game.achievements} title={$I("badges.panel.label")}>
      <div className="badges-container">
        <div className="achievement-header">{header}</div>
        {rows.map((row) => (
          <WBadgeRow key={row.name} {...row} />
        ))}
      </div>
    </WPanel>
  );
};

export default WBadgesPanel;
