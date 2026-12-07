import * as React from "react";

import { usePerMount } from "../hooks";
import WPanel from "../WPanel";
import { PactsBtnController } from "./PactsBtnController";
import { PayDebtBtnController } from "./PayDebtBtnController";
import WModernButton from "./WModernButton";
import WStackableButton from "../WStackableButton";

const WPactsPanel: React.FC = () => {
  const controller = usePerMount(() => new PactsBtnController(game));
  const payDebtController = usePerMount(() => new PayDebtBtnController(game));
  const pactsManager = game.religion.pactsManager;
  const repeatablePacts = pactsManager.pacts.filter((pact) => !pact.special);
  const specialPacts = pactsManager.pacts.filter((pact) => pact.special);
  const blackPyramid = game.religion.getZU("blackPyramid");
  const mausoleum = game.religion.getTU("mausoleum");
  const visible = Boolean(
    !game.religion.getPact("fractured").researched &&
    blackPyramid != null &&
    blackPyramid.val! > 0 &&
    ((mausoleum != null && mausoleum.val! > 0) ||
      game.science.getPolicy("radicalXenophobia")?.researched) &&
    game.getFeatureFlag("MAUSOLEUM_PACTS"),
  );

  return (
    <WPanel
      manager={game.religion}
      title={$I("religion.panel.pacts.label")}
      visible={visible}
    >
      <div>
        <span
          id="pactsTextSum"
          style={{ display: "inline-block", marginBottom: "10px" }}
          dangerouslySetInnerHTML={{ __html: pactsManager.getPactsTextSum() }}
        />
        <div>
          {repeatablePacts.map((pact) => (
            <WStackableButton
              key={pact.name}
              controller={controller}
              options={{ id: pact.name }}
            />
          ))}
          <WModernButton controller={payDebtController} />
          {specialPacts.map((pact) => (
            <WStackableButton
              key={pact.name}
              controller={controller}
              options={{ id: pact.name }}
            />
          ))}
        </div>
        <span
          id="pactsTextDeficit"
          dangerouslySetInnerHTML={{
            __html: pactsManager.getPactsTextDeficit(),
          }}
        />
        <div>
          <span
            id="pactsTextKarmaPunishment"
            dangerouslySetInnerHTML={{
              __html: pactsManager.getPactsTextKarmaPunishment(),
            }}
          />
        </div>
      </div>
    </WPanel>
  );
};

export default WPactsPanel;
