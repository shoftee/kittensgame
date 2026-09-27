import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WActionButton from "../WActionButton";
import WPanel from "../WPanel";
import WPerkButton from "./WPerkButton";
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
      <WActionButton
        name={$I("prestige.btn.burnParagon.label")}
        description={$I("prestige.btn.burnParagon.desc")}
        visible={game.resPool.get("paragon").value > 0}
        onClick={() => game.discardParagon()}
      />
      <WActionButton
        name={$I("prestige.btn.turnHGOff.label")}
        description={$I("prestige.btn.turnHGOff.desc")}
        visible={
          game.religion.activeHolyGenocide > 0 ||
          Boolean(game.religion.getTU("holyGenocide")?.on)
        }
        onClick={() => game.religion.turnHGOff()}
      />
    </WPanel>
  );
};

export default WMetaphysicsPanel;
