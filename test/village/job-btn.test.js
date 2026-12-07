// Unit tests for com.nuclearunicorn.game.ui.JobButton — the view behind the
// village job buttons, which renders the assign/unassign link lists and
// toggles the bldEnabled / bldlackResConvert CSS classes on the button node.
import { com } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";
import {
  installButtonViewStubs,
  renderButtonView,
} from "../helpers/button-view";

function jobButtonHarness(jobOverrides = {}) {
  const job = {
    name: "woodcutter",
    title: "Woodcutter",
    value: 3,
    unlocked: true,
    lackResConvert: undefined,
    ...jobOverrides,
  };
  return renderButtonView(
    com.nuclearunicorn.game.ui.JobButton,
    com.nuclearunicorn.game.ui.JobButtonController,
    { job: job.name },
    {
      beforeFetch: (controller, game) => {
        game.village = {
          getJob: jest.fn(() => job),
          getJobLimit: jest.fn(() => 100),
          getKittens: jest.fn(() => 100),
          getWorkerKittens: jest.fn(() => 0),
          hasFreeKittens: jest.fn(() => true),
          getFreeKittens: jest.fn(() => 10),
          assignJob: jest.fn(),
          unassignJob: jest.fn(),
        };
      },
      afterFetch: (model) => {
        model.job = job;
      },
    },
  );
}

describe("com.nuclearunicorn.game.ui.JobButton", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installButtonViewStubs();
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.JobButton");
  });

  it("inherits from ButtonModern", () => {
    const { button } = jobButtonHarness();
    expect(button).toBeInstanceOf(com.nuclearunicorn.game.ui.ButtonModern);
  });

  describe("renderLinks", () => {
    it("renders unassign and assign link lists keyed by link id", () => {
      const { button, model } = jobButtonHarness();

      expect(button.unassignLinks.unassign).toBeDefined();
      expect(button.assignLinks.assign).toBeDefined();
      // LINK_AMOUNTS (5/25/100) links exist because the village has kittens:
      expect(button.unassignLinks.unassign5).toBeDefined();
      expect(button.assignLinks.assign25).toBeDefined();
      expect(button.assignLinks.assign.link.textContent).toBe(
        model.assignLinks[0].title,
      );
    });
  });

  describe("update", () => {
    it("toggles bldEnabled for jobs with a convert resource", () => {
      const { button, model } = jobButtonHarness({ lackResConvert: false });

      model.job.value = 2;
      button.update();
      expect(button.domNode.classList.contains("bldEnabled")).toBe(true);
      expect(button.domNode.classList.contains("bldlackResConvert")).toBe(
        false,
      );

      model.job.value = 0;
      button.update();
      expect(button.domNode.classList.contains("bldEnabled")).toBe(false);
    });

    it("toggles bldlackResConvert when the convert resource is lacking", () => {
      const { button, model } = jobButtonHarness({ lackResConvert: true });

      model.job.value = 2;
      button.update();
      expect(button.domNode.classList.contains("bldlackResConvert")).toBe(true);
      expect(button.domNode.classList.contains("bldEnabled")).toBe(false);

      model.job.value = 0;
      button.update();
      expect(button.domNode.classList.contains("bldlackResConvert")).toBe(
        false,
      );
    });

    it("leaves the class list alone for jobs without a convert resource", () => {
      const { button } = jobButtonHarness({ lackResConvert: undefined });

      button.update();
      expect(button.domNode.classList.contains("bldEnabled")).toBe(false);
      expect(button.domNode.classList.contains("bldlackResConvert")).toBe(
        false,
      );
    });
  });
});
