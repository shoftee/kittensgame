export class LoadoutButtonController
  extends com.nuclearunicorn.game.ui.ButtonController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  defaults(): ButtonModel {
    const result = super.defaults();
    result.tooltipName = true;
    return result;
  }

  clickHandler(model: LoadoutBtnModel): void {
    model.options.loadout.setLoadout();
  }

  getDescription(model: LoadoutBtnModel): string {
    const loadout = model.options.loadout;

    let textToDisplay = "";
    if (loadout.leaderTrait) {
      textToDisplay +=
        $I("village.loadout.desc", [loadout.leaderTrait.title]) + "<br>";
    }
    if (loadout.leaderJob) {
      textToDisplay +=
        $I("village.loadout.desc2", [
          this.game.village.getJob(loadout.leaderJob).title,
        ]) + "<br>";
    }

    const loadoutJobsSum = loadout.getLoadoutJobsSum();
    let jobText = "";
    for (const i in loadout.jobs) {
      const job = loadout.jobs[i];
      if (job.value > 0) {
        jobText +=
          "<br>" +
          this.game.village.getJob(job.name).title +
          ": " +
          this.game.getDisplayValueExt(
            (job.value / loadoutJobsSum) * 1e2,
            "",
            false,
            2,
            "%",
          );
      }
    }
    textToDisplay += "<br>" + $I("village.loadout.desc3", [jobText]);

    let engineerText = "";
    for (const i in loadout.engineerJobs) {
      const engineerJob = loadout.engineerJobs[i];
      const engineerJobsSum = loadout.getLoadoutEngineerJobsSum();
      if (engineerJob.value > 0) {
        engineerText +=
          "<br>" +
          this.game.workshop.getCraft(engineerJob.craft).label +
          ": " +
          this.game.getDisplayValueExt(
            (engineerJob.value / engineerJobsSum) * 1e2,
            "",
            false,
            2,
            "%",
          );
      }
    }

    if (engineerText) {
      textToDisplay += $I("village.loadout.desc4", [engineerText]);
    }

    return textToDisplay;
  }

  deleteLoadout(loadout: Loadout): void {
    const loadouts = this.game.village.loadoutController.loadouts;
    loadouts.splice(loadouts.indexOf(loadout), 1);
    this.game.render();
  }

  saveLoadout(loadout: Loadout): void {
    const loadouts = this.game.village.loadoutController.loadouts;
    loadouts[loadouts.indexOf(loadout)].saveLoadout(true);
  }

  renameLoadout(loadout: Loadout): void {
    const loadouts = this.game.village.loadoutController.loadouts;
    loadouts[loadouts.indexOf(loadout)].renameLoadout();
  }

  getLinks(
    model: LoadoutBtnModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    const loadout = model.options.loadout;
    return [
      [
        {
          id: "save",
          title: $I("village.btn.loadout.save"),
          handler: () => {
            this.saveLoadout(loadout);
          },
        },
        {
          id: "rename",
          title: $I("village.btn.loadout.rename"),
          handler: () => {
            this.renameLoadout(loadout);
          },
        },
        {
          id: "delete",
          title: $I("village.btn.loadout.delete"),
          handler: () => {
            const doDelete = () => this.deleteLoadout(loadout);
            if (this.game.opts.noConfirm) {
              doDelete();
              return;
            }
            this.game.ui.confirm(
              "",
              $I("village.btn.loadout.delete.confirm", [loadout.title]),
              doDelete,
            );
          },
        },
      ],
      {
        title: loadout.pinned ? "[v]" : "[ ]",
        handler: () => {
          loadout.pinned = !loadout.pinned;
        },
      },
    ];
  }

  fetchModel(options: LoadoutButtonOptions): LoadoutBtnModel {
    return super.fetchModel(options);
  }

  fetchExtendedModel(model: LoadoutBtnModel): void {
    super.fetchExtendedModel(model);
  }

  buyItem(model: LoadoutBtnModel, event?: Event): BuyItemResult {
    return super.buyItem(model, event);
  }
}
