export class JobButtonController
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

  initModel(options: JobButtonOptions): JobBtnModel {
    const model = super.initModel(options);
    model.job = this.getJob(model);
    return model;
  }

  getJob(model: JobBtnModel): Job {
    return this.game.village.getJob(model.options.job);
  }

  updateEnabled(model: JobBtnModel): void {
    super.updateEnabled(model);
    if (
      !this.game.village.hasFreeKittens() ||
      this.game.village.getJobLimit(model.options.job) <=
        this.game.village.getWorkerKittens(model.options.job)
    ) {
      model.enabled = false;
    }
  }

  getName(model: JobBtnModel): string {
    const name = super.getName(model);
    return name + " (" + model.job.value + ")";
  }

  getDescription(model: JobBtnModel): string {
    return model.job.description as string;
  }

  updateVisible(model: JobBtnModel): void {
    model.visible = model.job.unlocked;
  }

  clickHandler(model: JobBtnModel, event: MouseEvent | KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey /*osx tears*/) {
      this.assignJobs(model, this.game.opts.batchSize || 10);
    } else if (event.shiftKey) {
      if (this.game.opts.noConfirm) {
        this.assignAllJobs(model);
      } else {
        const self = this;
        this.game.ui.confirm(
          "",
          $I("village.btn.assignall.confirmation.msg"),
          function () {
            self.assignAllJobs(model);
          },
          function () {},
        );
      }
    } else {
      this.assignJobs(model, 1);
    }
  }

  unassignJobs(model: JobBtnModel, amt: number): void {
    const job = model.job;

    if (job.value < amt) {
      amt = job.value;
    }

    if (amt > 0) {
      this.game.village.sim.removeJob(job.name, amt);
      if (typeof job.calculateEffects === "function") {
        job.calculateEffects(job, this.game);
      }
    }
  }

  unassignAllJobs(model: JobBtnModel): void {
    this.unassignJobs(model, model.job.value);
  }

  assignJobs(model: JobBtnModel, amt: number): void {
    this.game.village.assignJob(model.job, amt);
    if (typeof model.job.calculateEffects === "function") {
      model.job.calculateEffects(model.job, this.game);
    }
  }

  assignAllJobs(model: JobBtnModel): void {
    const freeKittens = this.game.village.getFreeKittens();
    this.assignJobs(model, freeKittens);
  }

  fetchModel(options: JobButtonOptions): JobBtnModel {
    const model = super.fetchModel(options);
    const self = this;
    // TODO(shoftee): this conflates controller and view behavior — it derives
    // whether enough kittens/job capacity exist for each batch (a model
    // concern) while emitting fully-formed assign link models with handlers
    // (a view concern). Consider splitting the two.
    // We will generate links for assigning/unassigning this many kittens:
    const LINK_AMOUNTS = [5, 25, 100];

    // Links for +/- 1
    model.unassignLinks = [
      {
        id: "unassign",
        title: "[–]",
        tooltip: "minus",
        handler: function () {
          self.unassignJobs(model, 1);
        },
      },
    ];
    model.assignLinks = [
      {
        id: "assign",
        title: "[+]",
        tooltip: "plus",
        handler: function () {
          self.assignJobs(model, 1);
        },
      },
    ];
    // Links for +/- amt, where amt is specified in LINK_AMOUNTS
    // (Generate only if we have at least 2x as many kittens as amt.)
    LINK_AMOUNTS.forEach(function (amt) {
      if (self.game.village.getKittens() < amt * 2) {
        // Skip generating links for this amt
        return;
      }
      if (self.game.village.getJobLimit(model.job.name) < amt) {
        // Doesn't make sense to assign +/- N to a job if the max is less than that...
        return;
      }
      model.unassignLinks.push({
        id: "unassign" + amt,
        title: "[-" + amt + "]",
        handler: function () {
          self.unassignJobs(model, amt);
        },
      });
      model.assignLinks.push({
        id: "assign" + amt,
        title: "[+" + amt + "]",
        handler: function () {
          self.assignJobs(model, amt);
        },
      });
    });

    // Links for +/- ALL
    model.unassignLinks.push({
      id: "unassignAll",
      title: $I("btn.all.unassign"),
      handler: function () {
        self.unassignAllJobs(model);
      },
    });
    model.assignLinks.push({
      id: "assignAll",
      title: $I("btn.all.assign"),
      handler: function () {
        self.assignAllJobs(model);
      },
    });
    return model;
  }

  getLinks(
    model: JobBtnModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return [model.unassignLinks, model.assignLinks];
  }

  getEffects(model: JobBtnModel): JobModifiers {
    const job = model.job;
    return job.modifiers;
  }

  getFlavor(model: JobBtnModel): string | undefined {
    const job = model.job;
    return job.flavor;
  }

  fetchExtendedModel(model: JobBtnModel): void {
    super.fetchExtendedModel(model);
  }

  buyItem(model: JobBtnModel, event?: Event): BuyItemResult {
    return super.buyItem(model, event);
  }
}
