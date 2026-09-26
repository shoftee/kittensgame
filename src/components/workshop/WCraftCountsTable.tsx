import * as React from "react";

const WCraftCountsTable: React.FC = () => {
  return (
    <>
      <span key="counts-header">
        {$I("workshop.craftPanel.counts.label") + ":"}
      </span>
      <table key="counts-table">
        <tbody>
          {...game.resPool.resources
            .filter((res) => res.craftable && res.value)
            .map((res) => (
              <tr key={res.name}>
                <td>{res.title || res.name + ":"}</td>
                <td>{game.getDisplayValueExt(res.value)}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </>
  );
};

export default WCraftCountsTable;
