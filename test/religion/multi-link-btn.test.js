// Unit tests for classes.ui.religion.MultiLinkBtn — the view behind religion
// buttons with fifth/half/all links (sacrifice, refine TCs, etc.). Driven
// through TransformBtnController, the controller the religion tab pairs it
// with for unicorn sacrifices.
import { classes, com } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";
import {
  installButtonViewStubs,
  renderButtonView,
} from "../helpers/button-view";

function multiLinkBtnHarness({ unicornSacController = false } = {}) {
  const controllerOpts = unicornSacController
    ? {
        gainMultiplier: () => 1,
        gainedResource: "tears",
      }
    : {
        gainMultiplier: () => 1,
        gainedResource: "timeCrystal",
      };
  return renderButtonView(
    classes.ui.religion.MultiLinkBtn,
    classes.ui.religion.TransformBtnController,
    {
      prices: unicornSacController
        ? [{ name: "unicorns", val: 2500 }]
        : [{ name: "timeCrystal", val: 25 }],
    },
    {
      beforeFetch: (controller, game) => {
        controller.controllerOpts = controllerOpts;
        // The religion controller derives link counts from the trade resource
        // and the gained resource. Stock both so every link renders:
        game.resPool.get = jest.fn((name) => ({
          name,
          title: name,
          value: 1000000,
          maxValue: 0,
          unlocked: true,
        }));
      },
    },
  );
}

describe("classes.ui.religion.MultiLinkBtn", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installButtonViewStubs();
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.religion.MultiLinkBtn");
  });

  it("inherits from ButtonModern", () => {
    const { button } = multiLinkBtnHarness();
    expect(button).toBeInstanceOf(com.nuclearunicorn.game.ui.ButtonModern);
  });

  describe("renderLinks", () => {
    it("renders all, half, and fifth links with their titles", () => {
      const { button, model } = multiLinkBtnHarness();

      expect(button.all.link.textContent).toBe(model.allLink.title);
      expect(button.half.link.textContent).toBe(model.halfLink.title);
      expect(button.fifth.link.textContent).toBe(model.fifthLink.title);
      expect(button.buttonContent.contains(button.fifth.link)).toBe(true);
    });

    it("labels the all link with the all glyph", () => {
      const { button, model } = multiLinkBtnHarness();

      // divider == 1 uses the i18n "all" glyph instead of a count:
      expect(model.allLink.title).toBe("$religion.sacrificeBtn.all$");
      expect(button.all.link.textContent).toBe("$religion.sacrificeBtn.all$");
    });
  });

  describe("update", () => {
    it("syncs link text with changed model titles", () => {
      const { button, model } = multiLinkBtnHarness();
      model.fifthLink.title = "x99";
      model.halfLink.title = "x50";

      button.update();

      expect(button.fifth.link.textContent).toBe("x99");
      expect(button.half.link.textContent).toBe("x50");
    });

    it("hides and shows links following model visibility", () => {
      const { button, model } = multiLinkBtnHarness();
      model.allLink.visible = false;

      button.update();
      expect(button.all.link.style.display).toBe("none");

      model.allLink.visible = true;
      button.update();
      expect(button.all.link.style.display).toBe("");
    });
  });
});
