import clsx from "clsx";
import * as React from "react";

import { useButtonController, useForceUpdate } from "./hooks";
import WButton from "./WButton";
import WPanel from "./WPanel";
import WTooltipContent from "./WTooltipContent";
import WProgress from "./WProgress";

function displayTemporalFlux(
  hasChronoforge: boolean | undefined,
): React.ReactNode {
  const temporalFlux = game.resPool.get("temporalFlux");
  const remainingTemporalFluxInSeconds =
    temporalFlux.value / game.ticksPerSecond;
  const maxTemporalFluxInSeconds = temporalFlux.maxValue / game.ticksPerSecond;
  return (
    <>
      <p className="m0 timeReadout">
        <span className="name">{$I("time.flux")}</span>
        <WProgress
          className="abs"
          current={game.getDisplayValueExt(temporalFlux.value)}
          maximum={game.getDisplayValueExt(temporalFlux.maxValue)}
        />
        <WProgress
          className="time"
          current={game.toDisplaySeconds(remainingTemporalFluxInSeconds)}
          maximum={game.toDisplaySeconds(maxTemporalFluxInSeconds)}
        />
      </p>
      {hasChronoforge && displayHeat()}
    </>
  );
}

function displayHeat(): React.ReactNode {
  const heat = game.time.heat;
  const heatMax = game.getEffect("heatMax");

  const heatDissipationPerSecond =
    game.getEffect("heatPerTick") * game.ticksPerSecond;
  const remainingHeatDissipationInSeconds = heat / heatDissipationPerSecond;
  const maxHeatInSeconds = heatMax / heatDissipationPerSecond;

  return (
    <p className="m0 heatReadout">
      <span className="name">{$I("time.heat")}</span>
      <WProgress
        className="abs"
        current={
          <span className={clsx(heat > heatMax && "overheat")}>
            {game.getDisplayValueExt(heat)}
          </span>
        }
        maximum={game.getDisplayValueExt(heatMax)}
      />
      <WProgress
        className="time"
        current={game.toDisplaySeconds(remainingHeatDissipationInSeconds)}
        maximum={game.toDisplaySeconds(maxHeatInSeconds)}
      />
    </p>
  );
}

const WTimeAccelerationButton: React.FC = () => {
  const forceUpdate = useForceUpdate();
  const controller = useButtonController(
    () => new classes.ui.time.AccelerateTimeBtnController(game),
  );

  const model = controller.fetchModel({
    name: $I("time.AccelerateTimeBtn.label"),
    description: $I("time.AccelerateTimeBtn.desc"),
  });

  return (
    <WButton
      model={model}
      onAction={() => {
        controller.buyItem();
        forceUpdate();
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
      links={[model.toggle]}
    />
  );
};

const WTimeControlPanel: React.FC = () => {
  const temporalFluxRef = React.useRef<HTMLDivElement>(null);

  const hasChronoforge = game.workshop.get("chronoforge").researched;

  return (
    <WPanel manager={game.time} title={$I("tab.name.time")}>
      <div ref={temporalFluxRef} className="temporalFluxContainer">
        {displayTemporalFlux(hasChronoforge)}
        <WTooltipContent target={temporalFluxRef} top={0} left={200}>
          <>
            <p className="m0">{$I("time.flux.desc")}</p>
            {hasChronoforge && (
              <p
                className="m0"
                dangerouslySetInnerHTML={{ __html: $I("time.chronoheat") }}
              />
            )}
          </>
        </WTooltipContent>
      </div>
      <div className="timeAccelerationContainer">
        <WTimeAccelerationButton />
      </div>
    </WPanel>
  );
};

export default WTimeControlPanel;
