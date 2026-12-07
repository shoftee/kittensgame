import React from "react";
import WPanel from "./WPanel";
import WActionButton from "./WActionButton";

function displayResetButton() {
  return (
    <div className="resetBtnContainer">
      <WActionButton
        name={$I("menu.reset")}
        description={$I("time.reset.desc")}
        onClick={() => game.reset()}
      />
    </div>
  );
}

function displayResetDetails() {
  const prestige = game.getResetPrestige();
  const paragonPoints = prestige.paragonPoints;
  const karmaKittens = prestige.karmaKittens;

  const stripe = 5;
  const karmaPointsPresent = game.getUnlimitedDR(game.karmaKittens, stripe);
  const karmaPointsAfter = game.getUnlimitedDR(karmaKittens, stripe);
  const karmaPoints =
    Math.floor((karmaPointsAfter - karmaPointsPresent) * 100) / 100;

  const bonus = game.prestige.getResetBonusBreakdown(
    paragonPoints,
    karmaPoints,
  );

  const items: {
    name: string;
    value: number;
    detailedBonuses: string[];
  }[] = [
    {
      name: $I("time.reset.karma"),
      value: karmaPoints,
      detailedBonuses: [
        $I("time.reset.bonus.happiness", [
          game.getDisplayValueExt(bonus.happiness * 100),
        ]),
      ],
    },
    {
      name: $I("time.reset.paragon"),
      value: paragonPoints,
      detailedBonuses: [
        $I("time.reset.bonus.storage", [
          game.getDisplayValueExt(bonus.storage * 100),
        ]),
        $I("time.reset.bonus.production", [
          game.getDisplayValueExt(bonus.production * 100),
        ]),
      ],
    },
  ];
  if (game.ironWill) {
    items.push({
      name: $I("time.reset.zebra"),
      value: game._getBonusZebras(),
      detailedBonuses: [],
    });
  }

  return (
    <div className="resetInstructions">
      <p
        className="m0"
        dangerouslySetInnerHTML={{ __html: $I("time.reset.instructional") }}
      />
      <ul className="resourceReadout">
        {items.map((item) => (
          <li key={item.name}>
            <span className="name">{item.name}</span>
            <span className="bonus">
              <span className="value">{item.value}</span>
              {item.detailedBonuses.length > 0 && (
                <ul className="details">
                  {item.detailedBonuses.map((bonus, i) => (
                    <li key={i}>{bonus}</li>
                  ))}
                </ul>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const WTimeResetPanel: React.FC = () => {
  return (
    <WPanel manager={game.time} title={$I("menu.reset")}>
      {displayResetButton()}
      {displayResetDetails()}
    </WPanel>
  );
};

export default WTimeResetPanel;
