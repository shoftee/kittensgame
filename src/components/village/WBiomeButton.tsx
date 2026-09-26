import clsx from "clsx";
import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton, { withFeedbackAll } from "../WButton";

const WBiomeButton: React.FC<{ biome: Biome }> = ({ biome }) => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () => new classes.ui.village.BiomeBtnController(game),
  );

  const model = controller.fetchModel({
    id: biome.name,
    name: biome.title,
    description: biome.desc,
    prices: [],
  });

  const segments: Array<ButtonSegmentModel | ButtonSegmentModel[]> = [
    [
      {
        id: "off1",
        title: "-",
        handler: () => controller.off(model),
      },
      {
        id: "offAll",
        title: "-" + $I("btn.all.minor"),
        handler: () => controller.offAll(model),
      },
    ],
    [
      {
        id: "add1",
        title: "+",
        cssClass:
          biome.val !== undefined && (biome.on || 0) < biome.val
            ? "enabled"
            : undefined,
        handler: () => controller.on(model),
      },
      {
        id: "addAll",
        title: "+" + $I("btn.all.minor"),
        handler: () => controller.onAll(model),
      },
    ],
  ];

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
        const biomeMeta = model.biome;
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
      segments={withFeedbackAll(segments, forceUpdate)}
    />
  );
};

export default WBiomeButton;
