import clsx from "clsx";
import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { confirmAction } from "../confirmAction";
import { usePerMount } from "../hooks";
import WActionButton from "../WActionButton";
import WButton, { withFeedbackAll } from "../WButton";
import WPanel from "../WPanel";
import { JobButtonController } from "./JobButtonController";
import { LoadoutButtonController } from "./LoadoutButtonController";
import { Loadout } from "../../village/Loadout";

const WJobButton: React.FC<{
  job: Job;
  controller: JobButtonController;
}> = ({ job, controller }) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel({ name: job.title, job: job.name });

  return (
    <WButton
      model={model}
      className={clsx(
        typeof job.lackResConvert == "boolean" &&
          job.value > 0 &&
          (job.lackResConvert ? "bldlackResConvert" : "bldEnabled"),
      )}
      onAction={(event) => {
        const result = controller.buyItem(model, event);
        if (result.itemBought) {
          forceUpdate();
        }
      }}
      tooltip={() => controller.getTooltipController().build(model)}
      segments={withFeedbackAll(controller.getLinks(model), forceUpdate)}
    />
  );
};

const WLoadoutButton: React.FC<{
  loadout: Loadout;
  controller: LoadoutButtonController;
}> = ({ loadout, controller }) => {
  const forceUpdate = useContextForceUpdate();

  let btnName = loadout.title ?? undefined;
  if (loadout.lastSelected) {
    btnName = "> " + btnName + " <";
  }
  const model = controller.fetchModel({ name: btnName, loadout });

  return (
    <WButton
      model={model}
      onAction={() => {
        controller.buyItem(model);
        forceUpdate();
      }}
      tooltip={() => controller.getTooltipController().build(model)}
      segments={withFeedbackAll(controller.getLinks(model), forceUpdate)}
    />
  );
};

const WJobsPanel: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const jobController = usePerMount(() => new JobButtonController(game));
  const loadoutController = usePerMount(
    () => new LoadoutButtonController(game),
  );

  const loadoutsUnlocked = game.prestige.getPerk("engeneering")?.researched;
  const readOnly = game.isReadOnly();
  const loadouts = game.village.loadoutController.loadouts;
  const defaultOn = loadouts.some((loadout) => loadout.isDefault);

  const createLoadout = () => {
    loadouts.push(new Loadout(game));
    forceUpdate();
  };

  const deleteAllLoadouts = () => {
    game.ui.confirm("", $I("village.loadout.delete.all.confirm"), () => {
      game.village.loadoutController.loadouts = [];
      forceUpdate();
    });
  };

  const toggleDefaultLoadouts = () => {
    game.village.loadoutController.toggleDefaultLoadouts();
    forceUpdate();
  };

  const clearJobs = () => {
    confirmAction("", $I("village.tab.clear.job.confirmation.msg"), () => {
      game.village.clearJobs(true);
      forceUpdate();
    });
  };

  return (
    <WPanel
      manager={game.village}
      title={$I("village.panel.job")}
      visible={!(game.ironWill && !game.village.getKittens())}
    >
      <table className="village-table">
        <tbody>
          <tr />
          <tr>
            <td colSpan={2} width="50%">
              {$I("village.general.free.kittens.label") +
                ": " +
                game.village.getFreeKittens() +
                " / " +
                game.village.getDiligentKittens()}
            </td>
            <td className={clsx(!loadoutsUnlocked && "invisible")}>
              {$I("village.loadout.title")}
              <a
                href="#"
                className={clsx(
                  "loadoutHref loadout-create",
                  readOnly && "hidden",
                )}
                onClick={(event) => {
                  event.preventDefault();
                  createLoadout();
                }}
              >
                {$I("village.loadout.create")}
              </a>
            </td>
          </tr>
        </tbody>
      </table>
      <div className={clsx("loadout", !loadoutsUnlocked && "invisible")}>
        {loadouts.map((loadout, i) => (
          <WLoadoutButton
            key={i}
            loadout={loadout}
            controller={loadoutController}
          />
        ))}
        <a
          href="#"
          className={clsx(
            "loadoutHref loadout-delete-all",
            readOnly && "hidden",
          )}
          onClick={(event) => {
            event.preventDefault();
            deleteAllLoadouts();
          }}
        >
          {$I("village.loadout.delete.all")}
        </a>
        <a
          href="#"
          className={clsx("loadoutHref", readOnly && "hidden")}
          onClick={(event) => {
            event.preventDefault();
            toggleDefaultLoadouts();
          }}
        >
          {defaultOn
            ? $I("village.loadout.remove.default")
            : $I("village.loadout.show.default")}
        </a>
      </div>
      {game.village.jobs.map((job) => (
        <WJobButton key={job.name} job={job} controller={jobController} />
      ))}
      <WActionButton
        name={$I("village.btn.job.clear")}
        description={$I("village.btn.job.clear.desc")}
        onClick={clearJobs}
      />
      <div className="clear" />
    </WPanel>
  );
};

export default WJobsPanel;
