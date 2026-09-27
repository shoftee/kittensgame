import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WPanel from "../WPanel";
import WBurnParagonButton from "./WBurnParagonButton";
import WPerkButton from "./WPerkButton";
import WTurnHolyGenocideOffButton from "./WTurnHolyGenocideOffButton";
import { PrestigeBtnController } from "./PrestigeBtnController";

const WMetaphysicsPanel: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(() => new PrestigeBtnController(game));
  const showMetaphysics =
    (game.science.get("metaphysics").researched &&
      game.resPool.get("paragon").value > 0) ||
    game.prestige.perks.some((perk) => perk.researched);

  if (!showMetaphysics) {
    return null;
  }

  return (
    <WPanel manager={game.prestige} title={$I("prestige.panel.label")}>
      <span
        style={{ display: "inline-block", marginBottom: "10px", width: "50%" }}
      />
      <div style={{ float: "right" }}>
        <span>
          <input
            id="prestigeHideResearched"
            type="checkbox"
            checked={Boolean(game.prestige.hideResearched)}
            onChange={() => {
              game.prestige.hideResearched = !game.prestige.hideResearched;
              forceUpdate();
            }}
          />
          <label htmlFor="prestigeHideResearched">
            {$I("prestige.toggleResearched.label")}
            <br />
          </label>
        </span>
      </div>
      {game.prestige.perks.map((perk) => (
        <WPerkButton key={perk.name} id={perk.name} controller={controller} />
      ))}
      <WBurnParagonButton />
      <WTurnHolyGenocideOffButton />
    </WPanel>
  );
};

export default WMetaphysicsPanel;
