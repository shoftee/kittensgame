import clsx from "clsx";
import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton, { withFeedbackAll } from "../WButton";
import { BiomeBtnController } from "./BiomeBtnController";

const WBiomeButton: React.FC<{ biome: Biome }> = ({ biome }) => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(() => new BiomeBtnController(game));

  const model = controller.fetchModel({ id: biome.name });

  return (
    <WButton
      model={model}
      className={clsx(biome.val && (biome.on || 0) > 0 && "bldEnabled")}
      onAction={(event) => {
        const result = controller.buyItem(model, event);
        if (result.itemBought) {
          forceUpdate();
        }
      }}
      tooltip={() => {
        const biomeMeta = model.metadata;
        let loreDesc: string | null = null;
        if (biomeMeta.lore) {
          for (const i in biomeMeta.lore) {
            if ((biomeMeta.val || 0) > Number(i)) {
              loreDesc = biomeMeta.lore[i];
            }
          }
        }
        return (
          <div className="tooltip-inner biome-tooltip">
            <div className="desc">{model.description}</div>
            {loreDesc ? (
              <div className="desc biome-lore">{loreDesc}</div>
            ) : null}
            {(biomeMeta.fauna ?? []).map((entry, i) => (
              <div key={i} className="fauna-row">
                <span className="fauna-name">{entry.title}</span>
                <span className="fauna-hp">
                  {game.getDisplayValueExt(entry.hp)}hp
                </span>
              </div>
            ))}
          </div>
        );
      }}
      segments={withFeedbackAll(controller.getLinks(model), forceUpdate)}
    />
  );
};

export default WBiomeButton;
