import * as React from "react";
import WCollapsiblePanel from "./WCollapsiblePanel";

interface WPinsProps {
  game: typeof game;
}

declare global {
  interface Window {
    WPins: React.FC<WPinsProps>;
  }
}

// Maps a traded resource to its svg icon; slab/scaffold reuse minerals/wood.
const tradeIcons: Record<string, string> = {
  minerals: "minerals",
  iron: "iron",
  wood: "wood",
  catnip: "catnip",
  titanium: "titanium",
  coal: "coal",
  uranium: "uranium",
  ivory: "ivory",
  slab: "minerals",
  scaffold: "wood",
};

// Returns the masked icon for a resource, or null when no icon is mapped.
function renderResource(name: string): React.ReactNode {
  const icon = tradeIcons[name];
  if (!icon) {
    return null;
  }
  return (
    <div
      className="svg-icon res-icon"
      style={{
        mask: `url('res/img/resources/${icon}.svg') no-repeat center / contain`,
      }}
    />
  );
}

const WPins: React.FC<WPinsProps> = ({ game }) => {
  const pinLinks: React.ReactNode[] = [];

  for (const race of game.diplomacy.races) {
    const buy = renderResource(race.buys[0].name);
    const sell = renderResource(race.sells[0].name);
    // Arrow only makes sense between two icons; skip it otherwise.
    const arrow = buy && sell ? <span className="trade-arrow">··</span> : null;
    if (race.pinned) {
      pinLinks.push(
        <div className="pin-link" key={race.title}>
          <a href="#" onClick={() => game.diplomacy.tradeAll(race)}>
            <span className="trade-icons" key="icons">
              {buy} {arrow} {sell}
            </span>
            <span key="label">
              {$I("left.trade")} {race.title}
            </span>
          </a>
        </div>,
      );
    }
  }

  for (const loadout of game.village.loadoutController.loadouts) {
    if (loadout.pinned) {
      const title = $I("left.loadout.do", [loadout.title]);
      pinLinks.push(
        <div className="pin-link" key={title}>
          <a href="#" onClick={() => loadout.setLoadout(true)}>
            {title}
          </a>
        </div>,
      );
    }
  }

  return (
    <WCollapsiblePanel title={$I("left.trade")}>{pinLinks}</WCollapsiblePanel>
  );
};

window.WPins = WPins;

export default WPins;
