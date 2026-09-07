// Unit tests for classes.ui.time.ShatterTCBtn — the view behind the
// chronoforge's shatter button: renders the fixed x1-cycle / x9-cycles /
// x10-eras links plus an optional custom-quantity link, and keeps their
// visibility, ordering and content in sync with the model on every update().
import { classes, com } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";
import {
  installButtonViewStubs,
  renderButtonView,
} from "../helpers/button-view";

function shatterTcBtnHarness({ shatterYearBoost = 0 } = {}) {
  return renderButtonView(
    classes.ui.time.ShatterTCBtn,
    classes.ui.time.ShatterTCBtnController,
    { prices: [{ name: "timeCrystal", val: 1 }] },
    {
      beforeFetch: (controller, game) => {
        game.calendar = {
          yearsPerCycle: 90,
          cyclesPerEra: 10,
          cycle: 0,
          season: 0,
          darkFutureYears: jest.fn(() => 0),
        };
        game.time = { heat: 0 };
        game.challenges.getChallenge = jest.fn(() => ({ researched: false }));
        game.opts.showNonApplicableButtons = true;
        game.getEffect = jest.fn((effect) =>
          effect === "shatterYearBoost" ? shatterYearBoost : 0,
        );
      },
    },
  );
}

describe("classes.ui.time.ShatterTCBtn", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installButtonViewStubs();
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.time.ShatterTCBtn");
  });

  it("inherits from ButtonModern", () => {
    const { button } = shatterTcBtnHarness();
    expect(button).toBeInstanceOf(com.nuclearunicorn.game.ui.ButtonModern);
  });

  describe("renderLinks", () => {
    it("renders the fixed shatter links with their model titles", () => {
      const { button, model } = shatterTcBtnHarness();

      expect(button.tenEras.link.textContent).toBe(model.tenErasLink.title);
      expect(button.previousCycle.link.textContent).toBe(
        model.previousCycleLink.title,
      );
      expect(button.nextCycle.link.textContent).toBe(model.nextCycleLink.title);
    });

    it("renders the custom link when the model provides one", () => {
      const { button, model } = shatterTcBtnHarness({ shatterYearBoost: 25 });

      expect(model.customLink).toBeDefined();
      expect(button.custom).toBeDefined();
      expect(button.custom.link.textContent).toBe(model.customLink.title);
    });

    it("renders no custom link when the model has none", () => {
      const { button } = shatterTcBtnHarness();

      expect(button.custom).toBeUndefined();
    });
  });

  describe("update", () => {
    it("hides and shows the fixed links following model visibility", () => {
      const { button, model } = shatterTcBtnHarness();

      model.tenErasLink.visible = false;
      model.previousCycleLink.visible = false;
      model.nextCycleLink.visible = false;
      button.update();

      expect(button.tenEras.link.style.display).toBe("none");
      expect(button.previousCycle.link.style.display).toBe("none");
      expect(button.nextCycle.link.style.display).toBe("none");

      model.tenErasLink.visible = true;
      model.previousCycleLink.visible = true;
      model.nextCycleLink.visible = true;
      button.update();

      expect(button.tenEras.link.style.display).toBe("");
      expect(button.previousCycle.link.style.display).toBe("");
      expect(button.nextCycle.link.style.display).toBe("");
    });

    it("marks the ten-eras link as rightmost while it is the only visible one", () => {
      const { button, model } = shatterTcBtnHarness();
      model.previousCycleLink.visible = false;
      model.nextCycleLink.visible = false;

      button.update();

      expect(button.tenEras.link.classList.contains("rightestLink")).toBe(true);
      expect(button.previousCycle.link.classList.contains("rightestLink")).toBe(
        false,
      );
    });

    it("moves the rightmost mark to the previous-cycle link next", () => {
      const { button, model } = shatterTcBtnHarness();
      model.tenErasLink.visible = false;
      model.nextCycleLink.visible = false;

      button.update();

      expect(button.previousCycle.link.classList.contains("rightestLink")).toBe(
        true,
      );
    });

    it("moves the rightmost mark to the next-cycle link last", () => {
      const { button, model } = shatterTcBtnHarness();
      model.tenErasLink.visible = false;
      model.previousCycleLink.visible = false;

      button.update();

      expect(button.nextCycle.link.classList.contains("rightestLink")).toBe(
        true,
      );
    });

    it("creates the custom link when one appears after render", () => {
      const { button, model } = shatterTcBtnHarness();

      expect(button.custom).toBeUndefined();
      model.customLink = {
        title: "x25",
        visible: true,
        handler: () => {},
      };

      button.update();

      expect(button.custom).toBeDefined();
      expect(button.custom.link.textContent).toBe("x25");
    });

    it("destroys the custom link when it disappears from the model", () => {
      const { button } = shatterTcBtnHarness({ shatterYearBoost: 25 });

      expect(button.custom).toBeDefined();

      button.model.customLink = undefined;
      button.update();

      expect(button.custom).toBeUndefined();
    });

    it("recreates the custom link when its title changes", () => {
      const { button, model } = shatterTcBtnHarness({ shatterYearBoost: 25 });
      const originalLink = button.custom.link;

      model.customLink.title = "x30";
      button.update();

      expect(button.custom.link).not.toBe(originalLink);
      expect(button.custom.link.textContent).toBe("x30");
    });

    it("keeps the custom link when its title is unchanged", () => {
      const { button } = shatterTcBtnHarness({ shatterYearBoost: 25 });
      const originalLink = button.custom.link;

      button.update();

      expect(button.custom.link).toBe(originalLink);
    });

    it("hides and shows the custom link following model visibility", () => {
      const { button, model } = shatterTcBtnHarness({ shatterYearBoost: 25 });
      model.customLink.visible = false;

      button.update();
      expect(button.custom.link.style.display).toBe("none");

      model.customLink.visible = true;
      button.update();
      expect(button.custom.link.style.display).toBe("");
    });
  });
});
