// Unit tests for JobButtonController — the controller behind the village job
// buttons (WJobsPanel). Each row is one job with assign/unassign link lists.
import { expect } from "@jest/globals";
import { createFakeGame } from "@/test/helpers/fake-game";
import { renderLabel } from "@/test/helpers/render-label";
import { JobButtonController } from "@/src/components/village/JobButtonController";

function jobStub(overrides = {}) {
  return {
    name: "woodcutter",
    title: "Woodcutter",
    description: "Chops wood.",
    modifiers: { woodcutter: 1 },
    value: 0,
    unlocked: true,
    flavor: "Chop chop.",
    ...overrides,
  };
}

describe("JobButtonController", () => {
  let game;
  let controller;
  let job;

  beforeEach(() => {
    job = jobStub();
    game = createFakeGame();
    game.village = {
      getJob: jest.fn(() => job),
      hasFreeKittens: jest.fn(() => true),
      getFreeKittens: jest.fn(() => 7),
      getKittens: jest.fn(() => 40),
      getJobLimit: jest.fn(() => 100),
      getWorkerKittens: jest.fn(() => 0),
      assignJob: jest.fn(),
      sim: { removeJob: jest.fn() },
    };
    controller = new JobButtonController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("defaults", () => {
    it("shows the tooltip name", () => {
      expect(controller.defaults().tooltipName).toBe(true);
    });
  });

  describe("initModel", () => {
    it("attaches the job looked up by the option name", () => {
      const model = controller.initModel({
        name: "Woodcutter",
        job: "woodcutter",
      });

      expect(game.village.getJob).toHaveBeenCalledWith("woodcutter");
      expect(model.job).toBe(job);
    });
  });

  describe("getName", () => {
    it("appends the assigned kitten count", () => {
      job.value = 12;

      const model = controller.initModel({
        name: "Woodcutter",
        job: "woodcutter",
      });

      expect(renderLabel(controller.getName(model))).toBe(
        '<div class="label"><span class="label-content">Woodcutter</span></div> (12)',
      );
    });
  });

  describe("getDescription", () => {
    it("reports the job description", () => {
      const model = controller.initModel({ job: "woodcutter" });

      expect(controller.getDescription(model)).toBe("Chops wood.");
    });
  });

  describe("getEffects", () => {
    it("reports the job modifiers", () => {
      const model = controller.initModel({ job: "woodcutter" });

      expect(controller.getTooltipController().getEffects(model)).toEqual({
        woodcutter: 1,
      });
    });
  });

  describe("getFlavor", () => {
    it("reports the job flavor", () => {
      const model = controller.initModel({ job: "woodcutter" });

      expect(controller.getTooltipController().getFlavor(model)).toBe(
        "Chop chop.",
      );
    });
  });

  describe("updateVisible", () => {
    it("shows an unlocked job", () => {
      const model = controller.initModel({ job: "woodcutter" });

      controller.updateVisible(model);

      expect(model.visible).toBe(true);
    });

    it("hides a locked job", () => {
      job.unlocked = false;
      const model = controller.initModel({ job: "woodcutter" });

      controller.updateVisible(model);

      expect(model.visible).toBe(false);
    });
  });

  describe("updateEnabled", () => {
    it("stays enabled with free kittens and job capacity", () => {
      const model = controller.initModel({ job: "woodcutter" });

      controller.updateEnabled(model);

      expect(model.enabled).toBe(true);
    });

    it("disables when no kittens are free", () => {
      game.village.hasFreeKittens.mockReturnValue(false);
      const model = controller.initModel({ job: "woodcutter" });

      controller.updateEnabled(model);

      expect(model.enabled).toBe(false);
    });

    it("disables once the job is at its limit", () => {
      game.village.getWorkerKittens.mockReturnValue(100);
      const model = controller.initModel({ job: "woodcutter" });

      controller.updateEnabled(model);

      expect(model.enabled).toBe(false);
    });
  });

  describe("assignJobs", () => {
    it("assigns the requested amount and recomputes effects", () => {
      job.calculateEffects = jest.fn();
      const model = controller.initModel({ job: "woodcutter" });

      controller.assignJobs(model, 3);

      expect(game.village.assignJob).toHaveBeenCalledWith(job, 3);
      expect(job.calculateEffects).toHaveBeenCalledWith(job, game);
    });

    it("skips the recompute for a job without calculateEffects", () => {
      const model = controller.initModel({ job: "woodcutter" });

      expect(() => controller.assignJobs(model, 1)).not.toThrow();
      expect(game.village.assignJob).toHaveBeenCalledWith(job, 1);
    });
  });

  describe("assignAllJobs", () => {
    it("assigns the whole free pool", () => {
      game.village.getFreeKittens.mockReturnValue(9);
      const model = controller.initModel({ job: "woodcutter" });

      controller.assignAllJobs(model);

      expect(game.village.assignJob).toHaveBeenCalledWith(job, 9);
    });
  });

  describe("unassignJobs", () => {
    it("removes the requested amount and recomputes effects", () => {
      job.value = 10;
      job.calculateEffects = jest.fn();
      const model = controller.initModel({ job: "woodcutter" });

      controller.unassignJobs(model, 4);

      expect(game.village.sim.removeJob).toHaveBeenCalledWith("woodcutter", 4);
      expect(job.calculateEffects).toHaveBeenCalledWith(job, game);
    });

    it("clamps the amount to the assigned count", () => {
      job.value = 2;
      const model = controller.initModel({ job: "woodcutter" });

      controller.unassignJobs(model, 9);

      expect(game.village.sim.removeJob).toHaveBeenCalledWith("woodcutter", 2);
    });

    it("does nothing when the job is empty", () => {
      job.value = 0;
      const model = controller.initModel({ job: "woodcutter" });

      controller.unassignJobs(model, 1);

      expect(game.village.sim.removeJob).not.toHaveBeenCalled();
    });
  });

  describe("unassignAllJobs", () => {
    it("removes every assigned kitten", () => {
      job.value = 6;
      const model = controller.initModel({ job: "woodcutter" });

      controller.unassignAllJobs(model);

      expect(game.village.sim.removeJob).toHaveBeenCalledWith("woodcutter", 6);
    });
  });

  describe("clickHandler", () => {
    let model;

    beforeEach(() => {
      job.value = 5;
      model = controller.initModel({ job: "woodcutter" });
    });

    it("assigns one kitten on a plain click", () => {
      controller.clickHandler(model, {});

      expect(game.village.assignJob).toHaveBeenCalledWith(job, 1);
    });

    it("assigns a batch on ctrl or meta click", () => {
      controller.clickHandler(model, { ctrlKey: true });
      controller.clickHandler(model, { metaKey: true });

      expect(game.village.assignJob).toHaveBeenNthCalledWith(1, job, 10);
      expect(game.village.assignJob).toHaveBeenNthCalledWith(2, job, 10);
    });

    it("assigns the whole free pool on shift click when confirmation is off", () => {
      game.village.getFreeKittens.mockReturnValue(8);

      controller.clickHandler(model, { shiftKey: true });

      expect(game.village.assignJob).toHaveBeenCalledWith(job, 8);
      expect(game.ui.confirm).not.toHaveBeenCalled();
    });

    it("confirms before an all-kittens assignment otherwise", () => {
      game.opts.noConfirm = false;

      controller.clickHandler(model, { shiftKey: true });

      expect(game.ui.confirm).toHaveBeenCalled();
      expect(game.village.assignJob).not.toHaveBeenCalled();

      game.ui.confirm.mock.calls[0][2]();

      expect(game.village.assignJob).toHaveBeenCalledWith(job, 7);
    });
  });

  describe("fetchModel", () => {
    let model;

    beforeEach(() => {
      model = controller.fetchModel({ name: "Woodcutter", job: "woodcutter" });
    });

    it("always offers the single and all link on both sides", () => {
      game.village.getKittens.mockReturnValue(0);

      const bare = controller.fetchModel({
        name: "Woodcutter",
        job: "woodcutter",
      });

      expect(bare.unassignLinks.map((link) => link.id)).toEqual([
        "unassign",
        "unassignAll",
      ]);
      expect(bare.assignLinks.map((link) => link.id)).toEqual([
        "assign",
        "assignAll",
      ]);
    });

    it("adds a batch link per amount the village and job can support", () => {
      game.village.getKittens.mockReturnValue(250);

      const roomy = controller.fetchModel({
        name: "Woodcutter",
        job: "woodcutter",
      });

      expect(roomy.unassignLinks.map((link) => link.id)).toEqual([
        "unassign",
        "unassign5",
        "unassign25",
        "unassign100",
        "unassignAll",
      ]);
    });

    it("skips a batch link when fewer than twice that many kittens exist", () => {
      game.village.getKittens.mockReturnValue(11);

      const limited = controller.fetchModel({
        name: "Woodcutter",
        job: "woodcutter",
      });

      expect(limited.assignLinks.map((link) => link.id)).toEqual([
        "assign",
        "assign5",
        "assignAll",
      ]);
    });

    it("skips a batch link that exceeds the job limit", () => {
      game.village.getJobLimit.mockReturnValue(20);

      const limited = controller.fetchModel({
        name: "Woodcutter",
        job: "woodcutter",
      });

      expect(limited.assignLinks.map((link) => link.id)).toEqual([
        "assign",
        "assign5",
        "assignAll",
      ]);
    });

    it("wires each link to the matching assignment", () => {
      job.value = 5;
      model.assignLinks[0].handler();
      expect(game.village.assignJob).toHaveBeenCalledWith(job, 1);

      model.unassignLinks[0].handler();
      expect(game.village.sim.removeJob).toHaveBeenCalledWith("woodcutter", 1);

      model.assignLinks[1].handler();
      expect(game.village.assignJob).toHaveBeenCalledWith(job, 5);
    });
  });

  describe("getLinks", () => {
    it("returns the unassign and assign lists as two groups", () => {
      const model = controller.fetchModel({ job: "woodcutter" });

      const [unassign, assign] = controller.getLinks(model);

      expect(unassign).toBe(model.unassignLinks);
      expect(assign).toBe(model.assignLinks);
    });
  });
});
