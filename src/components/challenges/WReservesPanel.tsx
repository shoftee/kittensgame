import * as React from "react";

import WActionButton from "../WActionButton";
import WPanel from "../WPanel";

interface ReserveKittenRow {
  kitten: GamePop;
  traitLabel: string;
  rank: number;
}

const MAX_KITTENS_TO_DISPLAY = 30;

function getReservedResourceStyle(res: GameResource): React.CSSProperties {
  const style: Record<string, string> = {};
  if (res.type == "uncommon") {
    style.color = "Coral";
  }
  if (res.type == "rare") {
    style.color = "orange";
    style.textShadow = "1px 0px 10px Coral";
  }
  if (res.color) {
    style.color = res.color;
  }
  if (res.style) {
    Object.assign(style, res.style);
  }
  return style as React.CSSProperties;
}

function buildReservedResources() {
  const resRes = game.challenges.reserves.reserveResources || {};
  const numReservedTypes = Object.keys(resRes).length;

  if (numReservedTypes < 1) {
    return <span>{$I("challendge.reserves.resources.none")}</span>;
  }

  const label = $I("challendge.reserves.resources.label");

  if (!game.prestige.getPerk("ascoh").researched) {
    let keyToUse = "challendge.reserves.resources.lessThan10";
    if (numReservedTypes >= 30) {
      keyToUse = "challendge.reserves.resources.30orMore";
    } else if (numReservedTypes >= 20) {
      keyToUse = "challendge.reserves.resources.20orMore";
    } else if (numReservedTypes >= 10) {
      keyToUse = "challendge.reserves.resources.10orMore";
    }
    return (
      <span>
        {label} {$I(keyToUse)}
      </span>
    );
  }

  const nonCraftableRows = [];
  const craftableRows = [];
  for (const res of game.resPool.resources) {
    const resAmt = resRes[res.name];
    if (typeof resAmt !== "number") {
      if (resAmt !== undefined) {
        console.error(
          "Invalid resourceAmount passed to buildReservedResources!",
        );
      }
      continue;
    }
    if (!resAmt) {
      continue;
    }
    const row = (
      <tr key={res.name}>
        <td style={getReservedResourceStyle(res)}>
          {res.title || res.name + ":"}
        </td>
        <td>{game.getDisplayValueExt(resAmt)}</td>
      </tr>
    );
    if (!res.craftable || res.name == "wood") {
      nonCraftableRows.push(row);
    } else {
      craftableRows.push(row);
    }
  }

  return (
    <table>
      <tbody>
        {nonCraftableRows}
        {nonCraftableRows.length > 0 && craftableRows.length > 0 ? (
          <tr>
            <td>
              <hr />
            </td>
          </tr>
        ) : null}
        {craftableRows}
      </tbody>
    </table>
  );
}

function buildReservedKittens(kittenRows: ReserveKittenRow[]) {
  const numResCryos = game.challenges.reserves.reserveCryochambers;

  return (
    <>
      {numResCryos ? (
        <span>
          {$I("challendge.reserves.cryochambers.label", [numResCryos])}
        </span>
      ) : null}
      {kittenRows.length && game.prestige.getPerk("ascoh").researched ? (
        <table>
          <tbody>
            {kittenRows.map(({ kitten, traitLabel, rank }, i) => {
              if (i > MAX_KITTENS_TO_DISPLAY) {
                return null;
              }
              if (i == MAX_KITTENS_TO_DISPLAY) {
                return (
                  <tr key="ellipsis">
                    <td>...</td>
                    <td>...</td>
                    <td>...</td>
                  </tr>
                );
              }
              return (
                <tr key={i}>
                  <td
                    style={{ paddingRight: "8px" }}
                    dangerouslySetInnerHTML={{
                      __html: game.village.getStyledName(kitten, false),
                    }}
                  />
                  <td style={{ whiteSpace: "nowrap", overflow: "clip" }}>
                    {traitLabel}
                  </td>
                  <td style={{ whiteSpace: "nowrap", overflow: "clip" }}>
                    {rank == 0
                      ? ""
                      : " (" + $I("village.census.rank") + " " + rank + ")"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : null}
    </>
  );
}

const WReservesPanel: React.FC = () => {
  const reserves = game.challenges.reserves;
  const kittenRows = React.useMemo<ReserveKittenRow[]>(() => {
    const fractured =
      game.religion.getPact("fractured").val &&
      game.getFeatureFlag("MAUSOLEUM_PACTS");
    return (reserves.reserveKittens || []).map((kitten) => {
      let traitLabel = kitten.trait.title;
      let rank: number = kitten.rank ?? 0;
      if (fractured) {
        traitLabel = "???";
        rank = game.rand(4) * 2;
        if (game.rand(100) < 25) {
          rank += 1;
        }
      }
      return { kitten, traitLabel, rank };
    });
  }, [reserves.reserveKittens]);

  const hasReserves = reserves.reservesExist();
  const visible = Boolean(
    hasReserves || game.science.get("chronophysics")?.researched,
  );
  const showReclaimInstructions =
    hasReserves && (game.challenges.anyChallengeActive() || game.ironWill);

  return (
    <WPanel
      manager={game.challenges}
      title={$I("challendge.reserves.panel.label")}
      visible={visible}
    >
      <span style={{ display: "inline-block", marginBottom: "16px" }}>
        {$I("challendge.reserves.panel.summary")}
      </span>
      <WActionButton
        name={$I("challendge.reclaimReserves.label")}
        description={$I("challendge.reclaimReserves.desc")}
        visible={
          !game.challenges.anyChallengeActive() && !game.ironWill && hasReserves
        }
        onClick={() => {
          game.challenges.reserves.addReserves();
          game.ui.render();
        }}
      />
      <span
        style={{
          marginBottom: "16px",
          display: showReclaimInstructions ? "block" : "none",
        }}
      >
        {$I("challendge.reserves.panel.reclaim.instructions")}
      </span>
      <table>
        <tbody>
          <tr>
            <td className="craftStuffPanel" style={{ width: "40%" }}>
              {buildReservedResources()}
            </td>
            <td className="craftStuffPanel" style={{ width: "60%" }}>
              {buildReservedKittens(kittenRows)}
            </td>
          </tr>
        </tbody>
      </table>
    </WPanel>
  );
};

export default WReservesPanel;
