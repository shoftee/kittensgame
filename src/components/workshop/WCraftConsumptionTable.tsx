import * as React from "react";

const WCraftConsumptionTable: React.FC = () => {
  const engineerConsumption = game.workshop.getConsumptionEngineers();
  const hasConsumption = Object.keys(engineerConsumption).length > 0;

  if (!hasConsumption) {
    return null;
  }

  return (
    <>
      <span key="consumption-header">
        {$I("workshop.craftPanel.consumption.label") + ":"}
      </span>
      <table key="consumption-table">
        <tbody>
          {...game.resPool.resources
            .filter((res) => engineerConsumption[res.name])
            .map((res) => (
              <tr key={res.name}>
                <td>{res.title || res.name + ":"}</td>
                <td>
                  {game.getDisplayValueExt(
                    engineerConsumption[res.name],
                    false,
                    true,
                  )}
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </>
  );
};

export default WCraftConsumptionTable;
