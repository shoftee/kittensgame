import clsx from "clsx";
import * as React from "react";

import { useContextForceUpdate } from "./ForceUpdateContext";
import { usePerMount } from "./hooks";
import WButton from "./WButton";
import WPanel from "./WPanel";
import WTooltipContent from "./WTooltipContent";

interface WCraftButtonProps {
  craft: CraftRecipe;
  controller: com.nuclearunicorn.game.ui.CraftButtonController;
}

const WCraftButton: React.FC<WCraftButtonProps> = ({ craft, controller }) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel({
    name: craft.label,
    description: craft.description,
    craft: craft.name,
    prices: game.workshop.getCraftPrice(craft),
  });

  const segments: Array<ButtonSegmentModel | ButtonSegmentModel[]> = [
    model.unassignCraftLinks.map((segment) => ({
      ...segment,
      handler: (event: Event) => {
        segment.handler(event);
        forceUpdate();
      },
    })),
    model.assignCraftLinks.map((segment) => ({
      ...segment,
      handler: (event: Event) => {
        segment.handler(event);
        forceUpdate();
      },
    })),
  ];

  return (
    <WButton
      model={model}
      className={clsx(
        (model.craft.value ?? 0) > 0 && "craftOn",
        (model.craft.value ?? 0) > 0 &&
          (model.craft.isLimitedAmt ? "bldlackResConvert" : "bldEnabled"),
      )}
      onAction={(event) => {
        const result = controller.buyItem(model, event);
        if (result.itemBought) {
          forceUpdate();
        }
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
      segments={segments}
    />
  );
};

const WWorkshopCraftPanel: React.FC = () => {
  const controller = usePerMount(
    () => new com.nuclearunicorn.game.ui.CraftButtonController(game),
  );
  const headerRef = React.useRef<HTMLTableCellElement>(null);

  const engineerConsumption = game.workshop.getConsumptionEngineers();
  const hasConsumption = Object.keys(engineerConsumption).length > 0;
  const mechanization = game.science.get("mechanization").researched;

  const craftableRows = game.resPool.resources
    .filter((res) => res.craftable && res.value)
    .map((res) => (
      <tr key={res.name}>
        <td>{res.title || res.name + ":"}</td>
        <td>{game.getDisplayValueExt(res.value)}</td>
      </tr>
    ));

  const consumptionRows = game.resPool.resources
    .filter((res) => engineerConsumption[res.name])
    .map((res) => (
      <tr key={res.name}>
        <td>{res.title || res.name + ":"}</td>
        <td>
          {game.getDisplayValueExt(engineerConsumption[res.name], false, true)}
        </td>
      </tr>
    ));

  return (
    <WPanel
      manager={game.workshop}
      title={$I("workshop.craftPanel.label")}
      visible={game.science.get("construction").researched}
    >
      <table>
        <tbody>
          <tr>
            <td colSpan={2} style={{ cursor: "pointer" }} ref={headerRef}>
              {mechanization
                ? $I("workshop.craftPanel.header.freeEngineers") +
                  ": " +
                  game.village.getFreeEngineers() +
                  " / " +
                  game.village.getWorkerKittens("engineer")
                : ""}
            </td>
          </tr>
          <tr style={{ height: "1px" }}>
            <td rowSpan={2}>
              {game.workshop.crafts.map((craft) => (
                <WCraftButton
                  key={craft.name}
                  craft={craft}
                  controller={controller}
                />
              ))}
            </td>
            <td className="craftStuffPanel" style={{ paddingLeft: "50px" }}>
              <span>{$I("workshop.craftPanel.counts.label") + ":"}</span>
              <table style={{ paddingTop: "20px" }}>
                <tbody>{craftableRows}</tbody>
              </table>
            </td>
          </tr>
          <tr>
            <td className="craftStuffPanel" style={{ paddingLeft: "50px" }}>
              {hasConsumption ? (
                <>
                  <span>
                    {$I("workshop.craftPanel.consumption.label") + ":"}
                  </span>
                  <table style={{ paddingTop: "20px" }}>
                    <tbody>{consumptionRows}</tbody>
                  </table>
                </>
              ) : null}
            </td>
          </tr>
        </tbody>
      </table>
      <WTooltipContent target={headerRef} top={5}>
        {$I("workshop.craftPanel.header.tooltip")}
      </WTooltipContent>
    </WPanel>
  );
};

export default WWorkshopCraftPanel;
