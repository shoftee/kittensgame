import * as React from "react";

import { usePerMount } from "../hooks";
import WPanel from "../WPanel";
import { CraftButtonController } from "./CraftButtonController";
import WCraftButton from "./WCraftButton";
import WCraftConsumptionTable from "./WCraftConsumptionTable";
import WCraftCountsTable from "./WCraftCountsTable";
import WCraftEngineersHeader from "./WCraftEngineersHeader";

const WCraftPanel: React.FC = () => {
  const controller = usePerMount(() => new CraftButtonController(game));

  return (
    <WPanel
      manager={game.workshop}
      title={$I("workshop.craftPanel.label")}
      visible={game.science.get("construction").researched}
    >
      <WCraftEngineersHeader />
      <table className="craftPanel">
        <tbody>
          <tr>
            <td className="craftButtons">
              {game.workshop.crafts.map((craft) => (
                <WCraftButton
                  key={craft.name}
                  recipe={craft.name}
                  controller={controller}
                />
              ))}
            </td>
            <td>
              <table>
                <tbody>
                  <tr className="craftStuff">
                    <td className="craftStuffPanel">
                      <WCraftCountsTable />
                    </td>
                  </tr>
                  <tr className="craftStuff">
                    <td className="craftStuffPanel">
                      <WCraftConsumptionTable />
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
      </table>
    </WPanel>
  );
};

export default WCraftPanel;
