import * as React from "react";

import { useForceUpdate } from "../hooks";
import WActionButton from "../WActionButton";
import WPanel from "../WPanel";

interface ChallengeEffectRow {
  displayEffectName: string;
  displayEffectValue: string;
}

function getChallengeEffectRows(challenge: Challenge): ChallengeEffectRow[] {
  const rows: ChallengeEffectRow[] = [];
  if (!challenge.unlocked) {
    return rows;
  }
  for (const effectName in challenge.effects || {}) {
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

const WEffectsPanel: React.FC = () => {
  const forceUpdate = useForceUpdate();

  return (
    <>
      <WActionButton
        name={
          game.detailedChallengeInfo
            ? $I("challendge.effects.hide.label")
            : $I("challendge.effects.show.label")
        }
        description={$I("challendge.effects.toggle.desc")}
        visible={game.challenges.challenges.some(
          (challenge) => getChallengeEffectRows(challenge).length > 0,
        )}
        onClick={() => {
          game.detailedChallengeInfo = !game.detailedChallengeInfo;
          forceUpdate();
        }}
      />
      {game.challenges.challenges.map((challenge) => {
        const rows = getChallengeEffectRows(challenge);
        return (
          <WPanel
            key={challenge.name}
            manager={game.challenges}
            title={$I("challendge.effects.panel.label", [challenge.label])}
            visible={game.detailedChallengeInfo && rows.length > 0}
          >
            <ul style={{ marginTop: "0px", marginBottom: "0px" }}>
              {rows.map((row) => (
                <li key={row.displayEffectName}>
                  {row.displayEffectName}: {row.displayEffectValue}
                </li>
              ))}
            </ul>
          </WPanel>
        );
      })}
    </>
  );
};

export default WEffectsPanel;
