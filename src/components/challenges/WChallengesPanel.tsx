import * as React from "react";

import {
  ForceUpdateProvider,
  useContextForceUpdate,
} from "../ForceUpdateContext";
import { useForceUpdate } from "../hooks";
import WActionButton from "../WActionButton";
import WPanel from "../WPanel";
import WChallengeButton from "./WChallengeButton";

const WApplyPendingButton: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const numPending = game.challenges.getCountPending();

  return (
    <WActionButton
      name={$I("challendge.applyPending.label", [numPending])}
      description={$I("challendge.applyPending.desc")}
      visible={numPending > 0}
      onClick={() => {
        game.challenges.applyPending();
        forceUpdate();
      }}
    />
  );
};

const WChallengesPanel: React.FC = () => {
  const forceUpdate = useForceUpdate();

  const numPending = game.challenges.getCountPending();
  const hasChronospheres = (game.bld.get("chronosphere")?.val ?? 0) > 0;

  return (
    <ForceUpdateProvider forceUpdate={forceUpdate}>
      <WPanel manager={game.challenges} title={$I("challendge.panel.label")}>
        <div className="challenges-body">
          <div className="challenges-buttons">
            {game.challenges.challenges.map((challenge) => (
              <WChallengeButton key={challenge.name} challenge={challenge} />
            ))}
          </div>
          <div className="apply-challenges" hidden={numPending === 0}>
            <p>{$I("challendge.panel.pending", [numPending])}</p>
            {hasChronospheres && (
              <p>{$I("challendge.btn.chronosphere.desc")}</p>
            )}
            <WApplyPendingButton />
          </div>
        </div>
      </WPanel>
    </ForceUpdateProvider>
  );
};

export default WChallengesPanel;
