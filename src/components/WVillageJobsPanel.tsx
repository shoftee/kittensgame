import clsx from "clsx";
import * as React from "react";

import { useContextForceUpdate } from "./ForceUpdateContext";
import { usePerMount } from "./hooks";
import WActionButton from "./WActionButton";
import WButton from "./WButton";
import WPanel from "./WPanel";

const WJobButton: React.FC<{
  job: Job;
  controller: com.nuclearunicorn.game.ui.JobButtonController;
}> = ({ job, controller }) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel({ name: job.title, job: job.name });

  const wrapLink = (segment: ButtonSegmentModel): ButtonSegmentModel => ({
    ...segment,
    handler: () => {
      segment.handler(new Event("click"));
      forceUpdate();
    },
  });

  return (
    <WButton
      model={model}
      className={clsx(
        typeof job.lackResConvert == "boolean" &&
          (job.lackResConvert
            ? job.value > 0 && "bldlackResConvert"
            : job.value > 0 && "bldEnabled"),
      )}
      onAction={(event) => {
        const result = controller.buyItem(model, event);
        if (result.itemBought) {
          forceUpdate();
        }
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
      segments={[
        model.unassignLinks.map(wrapLink),
        model.assignLinks.map(wrapLink),
      ]}
    />
  );
};

const WLoadoutButton: React.FC<{
  loadout: Loadout;
  controller: com.nuclearunicorn.game.ui.LoadoutButtonController;
}> = ({ loadout, controller }) => {
  const forceUpdate = useContextForceUpdate();

  let btnName = loadout.title;
  if (loadout.lastSelected) {
    btnName = "> " + btnName + " <";
  }
  const model = controller.fetchModel({ name: btnName, loadout });

  const editLinks: ButtonSegmentModel[] = [
    {
      id: "save",
      title: $I("village.btn.loadout.save"),
      handler: () => {
        controller.saveLoadout(loadout);
        forceUpdate();
      },
    },
    {
      id: "rename",
      title: $I("village.btn.loadout.rename"),
      handler: () => {
        controller.renameLoadout(loadout);
        forceUpdate();
      },
    },
    {
      id: "delete",
      title: $I("village.btn.loadout.delete"),
      handler: () => {
        if (game.opts.noConfirm) {
          controller.deleteLoadout(loadout);
        } else {
          game.ui.confirm(
            "",
            $I("village.btn.loadout.delete.confirm", [loadout.title]),
            () => controller.deleteLoadout(loadout),
          );
        }
        forceUpdate();
      },
    },
  ];
  const pinLink: ButtonSegmentModel = {
    title: loadout.pinned ? "[v]" : "[ ]",
    handler: () => {
      loadout.pinned = !loadout.pinned;
      forceUpdate();
    },
  };

  return (
    <WButton
      model={model}
      onAction={() => {
        controller.buyItem(model);
        forceUpdate();
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
      segments={[editLinks, pinLink]}
    />
  );
};

const WVillageJobsPanel: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const jobController = usePerMount(
    () => new com.nuclearunicorn.game.ui.JobButtonController(game),
  );
  const loadoutController = usePerMount(
    () => new com.nuclearunicorn.game.ui.LoadoutButtonController(game),
  );

  const loadoutsUnlocked = game.prestige.getPerk("engeneering").researched;
  const readOnly = game.isReadOnly();
  const loadouts = game.village.loadoutController.loadouts;
  const defaultOn = loadouts.some((loadout) => loadout.isDefault);

  const createLoadout = () => {
    loadouts.push(new com.nuclearunicorn.game.village.Loadout(game));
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
    if (game.opts.noConfirm) {
      game.village.clearJobs(true);
      forceUpdate();
    } else {
      game.ui.confirm("", $I("village.tab.clear.job.confirmation.msg"), () => {
        game.village.clearJobs(true);
        forceUpdate();
      });
    }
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

export default WVillageJobsPanel;
