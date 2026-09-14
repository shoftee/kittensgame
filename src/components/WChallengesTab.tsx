import * as React from "react";

import WButton from "./WButton";
import WPanel from "./WPanel";
import WTooltipContent from "./WTooltipContent";
import useRegisteredPanel from "./useRegisteredPanel";

interface ChallengeEffectRow {
  displayEffectName: string;
  displayEffectValue: string;
}

interface ReserveKittenRow {
  kitten: ReserveKitten;
  traitLabel: string;
  rank: number;
}

const MAX_KITTENS_TO_DISPLAY = 30;

/**
 * Plain action button: a label, a static description tooltip, visibility
 * and a click handler. The classic ButtonController/WButton path is only
 * worth its keep for buttons that reuse shared machinery (prices, effect
 * tooltips); these carry none of it.
 */
const WActionButton: React.FC<{
  game: GamePage;
  name: string;
  description: string;
  visible: boolean;
  onClick: () => void;
}> = ({ game, name, description, visible, onClick }) => {
  const domNodeRef = React.useRef<HTMLDivElement>(null);

  const onAction = () => {
    if (game.isReadOnly()) {
      return;
    }
    if (domNodeRef.current) {
      const btnNode = jQuery(domNodeRef.current);
      btnNode.animate({ opacity: 0.5 }, 70, () => {
        btnNode.animate({ opacity: 1.0 }, 70);
      });
    }
    onClick();
  };

  return (
    <div
      ref={domNodeRef}
      tabIndex={0}
      aria-description={description}
      className="btn nosel modern"
      style={{ position: "relative", display: visible ? "block" : "none" }}
      onClick={onAction}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          onAction();
        }
      }}
    >
      <div className="btnContent" title="">
        <span className="btnTitle" dangerouslySetInnerHTML={{ __html: name }} />
      </div>
      <WTooltipContent target={domNodeRef} left={300}>
        <div className="tooltip-inner">
          <div
            className="desc"
            dangerouslySetInnerHTML={{ __html: description }}
          />
        </div>
      </WTooltipContent>
    </div>
  );
};

interface WChallengesTabPanelProps {
  title: string;
  forceUpdate: () => void;
  visible?: boolean;
  children: React.ReactNode;
}

const WChallengesTabPanel: React.FC<WChallengesTabPanelProps> = ({
  title,
  forceUpdate,
  visible = true,
  children,
}) => {
  const panel = useRegisteredPanel(game.challenges, title);

  return (
    <WPanel
      title={title}
      visible={visible}
      collapsed={panel.collapsed}
      onToggle={() => {
        panel.collapsed = !panel.collapsed;
        panel.onToggle(panel.collapsed);
        forceUpdate();
      }}
    >
      {children}
    </WPanel>
  );
};

function buildChallengesPanel(game: GamePage, forceUpdate: () => void) {
  const controller = new classes.ui.ChallengeBtnController(game);
  const numPending = game.challenges.getCountPending();

  let message = $I("challendge.panel.pending", [numPending]);
  if (game.bld.get("chronosphere").val > 0) {
    message += $I("challendge.btn.chronosphere.desc");
  }

  return (
    <WChallengesTabPanel
      title={$I("challendge.panel.label")}
      forceUpdate={forceUpdate}
    >
      <span
        style={{
          display: numPending > 0 ? "inline-block" : "none",
          marginBottom: "16px",
        }}
      >
        {message}
      </span>
      {game.challenges.challenges.map((challenge) => (
        <WButton
          key={challenge.name}
          game={game}
          options={{ id: challenge.name }}
          controller={controller}
          forceUpdate={forceUpdate}
        />
      ))}
    </WChallengesTabPanel>
  );
}

function buildApplyPendingButton(game: GamePage, forceUpdate: () => void) {
  const numPending = game.challenges.getCountPending();

  return (
    <WActionButton
      game={game}
      name={$I("challendge.applyPending.label", [numPending])}
      description={$I("challendge.applyPending.desc")}
      visible={numPending > 0}
      onClick={() => {
        game.challenges.applyPending();
        forceUpdate();
      }}
    />
  );
}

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
    for (const styleKey in res.style) {
      style[styleKey] = res.style[styleKey];
    }
  }
  return style as React.CSSProperties;
}

function buildReservedResources(game: GamePage) {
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

function buildReservedKittens(game: GamePage, kittenRows: ReserveKittenRow[]) {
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

const WReservesPanel: React.FC<{
  game: GamePage;
  forceUpdate: () => void;
}> = ({ game, forceUpdate }) => {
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
    <WChallengesTabPanel
      title={$I("challendge.reserves.panel.label")}
      visible={visible}
      forceUpdate={forceUpdate}
    >
      <span style={{ display: "inline-block", marginBottom: "16px" }}>
        {$I("challendge.reserves.panel.summary")}
      </span>
      <WActionButton
        game={game}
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
              {buildReservedResources(game)}
            </td>
            <td className="craftStuffPanel" style={{ width: "60%" }}>
              {buildReservedKittens(game, kittenRows)}
            </td>
          </tr>
        </tbody>
      </table>
    </WChallengesTabPanel>
  );
};

function getChallengeEffectRows(
  game: GamePage,
  challenge: Challenge,
): ChallengeEffectRow[] {
  const rows: ChallengeEffectRow[] = [];
  if (!challenge.unlocked) {
    return rows;
  }
  for (const effectName in challenge.effects) {
    const displayParams = game.getEffectDisplayParams(
      effectName,
      challenge.totalEffectsCached
        ? challenge.totalEffectsCached[effectName]
        : undefined,
      false,
    );
    if (!displayParams) {
      continue;
    }
    rows.push({
      displayEffectName: displayParams.displayEffectName,
      displayEffectValue: displayParams.displayEffectValue,
    });
  }
  return rows;
}

function buildShowEffectsButton(game: GamePage, forceUpdate: () => void) {
  return (
    <WActionButton
      game={game}
      name={
        game.detailedChallengeInfo
          ? $I("challendge.effects.hide.label")
          : $I("challendge.effects.show.label")
      }
      description={$I("challendge.effects.toggle.desc")}
      visible={game.challenges.challenges.some(
        (challenge) => getChallengeEffectRows(game, challenge).length > 0,
      )}
      onClick={() => {
        game.detailedChallengeInfo = !game.detailedChallengeInfo;
        forceUpdate();
      }}
    />
  );
}

function buildEffectPanels(game: GamePage, forceUpdate: () => void) {
  return game.challenges.challenges.map((challenge) => {
    const rows = getChallengeEffectRows(game, challenge);
    return (
      <WChallengesTabPanel
        key={challenge.name}
        title={$I("challendge.effects.panel.label", [challenge.label])}
        visible={!!game.detailedChallengeInfo && rows.length > 0}
        forceUpdate={forceUpdate}
      >
        <ul style={{ marginTop: "0px", marginBottom: "0px" }}>
          {rows.map((row) => (
            <li key={row.displayEffectName}>
              {row.displayEffectName}: {row.displayEffectValue}
            </li>
          ))}
        </ul>
      </WChallengesTabPanel>
    );
  });
}

const WChallengesTab: React.FC = () => {
  const [, forceUpdate] = React.useReducer((x) => x + 1, 0);

  React.useEffect(() => {
    const handle = subscribe("ui/update", () => forceUpdate());
    return () => {
      unsubscribe(handle);
    };
  }, []);

  return (
    <>
      {buildChallengesPanel(game, forceUpdate)}
      <div style={{ marginBottom: "15px" }} />
      {buildApplyPendingButton(game, forceUpdate)}
      <WReservesPanel game={game} forceUpdate={forceUpdate} />
      <div style={{ marginBottom: "15px" }} />
      {buildShowEffectsButton(game, forceUpdate)}
      {buildEffectPanels(game, forceUpdate)}
    </>
  );
};

declare global {
  interface Window {
    WChallengesTab: typeof WChallengesTab;
  }
}

window.WChallengesTab = WChallengesTab;

export default WChallengesTab;
