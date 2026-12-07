// Unit tests for com.nuclearunicorn.game.ui.BuildingBtn — the base view for
// building buttons: adds the sell link, the +/- toggle link lists, the
// on/off and automation links, and keeps their state in sync with the
// building metadata on every update().
import { com } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";
import {
  installButtonViewStubs,
  renderButtonView,
} from "../helpers/button-view";

function buildingBtnHarness({
  building = null,
  onOff = false,
  automation = false,
  afterFetch = null,
} = {}) {
  const metadata = {
    name: "hut",
    val: 1,
    on: 0,
    description: "hut description",
    prices: [{ name: "wood", val: 100 }],
    effects: {},
    togglable: true,
    ...building,
  };
  if (onOff) {
    metadata.togglableOnOff = true;
  }
  if (automation) {
    metadata.isAutomationEnabled = true;
  }
  return renderButtonView(
    com.nuclearunicorn.game.ui.BuildingBtn,
    com.nuclearunicorn.game.ui.BuildingBtnController,
    { name: "hut", building: "hut", prices: [{ name: "wood", val: 100 }] },
    {
      beforeFetch: (controller, game) => {
        game.bld.get = jest.fn(() => metadata);
      },
      afterFetch: afterFetch
        ? (model) => {
            afterFetch(model);
          }
        : undefined,
    },
  );
}

describe("com.nuclearunicorn.game.ui.BuildingBtn", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installButtonViewStubs();
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.BuildingBtn");
  });

  it("inherits from ButtonModern", () => {
    const { button } = buildingBtnHarness();
    expect(button).toBeInstanceOf(com.nuclearunicorn.game.ui.ButtonModern);
  });

  describe("renderLinks", () => {
    it("renders no sell link when the model does not offer one", () => {
      const { button } = buildingBtnHarness();

      expect(button.sellHref).toBeNull();
      expect(button.domNode.classList.contains("hasSellLink")).toBe(false);
    });

    it("renders the sell link tagged with hasSellLink when the model offers one", () => {
      const { button } = buildingBtnHarness({
        afterFetch: (model) => {
          model.showSellLink = true;
        },
      });

      expect(button.sellHref).toBeDefined();
      expect(button.domNode.classList.contains("hasSellLink")).toBe(true);
    });

    it("marks wide buttons with the sell link as small-text", () => {
      const { button } = buildingBtnHarness({
        building: { name: "steamworks", val: 10 },
        afterFetch: (model) => {
          model.showSellLink = true;
          model.hasSellLink = true;
        },
      });

      expect(button.domNode.classList.contains("small-text")).toBe(true);
    });

    it("leaves narrow low-count buttons without the small-text mark", () => {
      const { button } = buildingBtnHarness({
        afterFetch: (model) => {
          model.showSellLink = true;
          model.hasSellLink = true;
        },
      });

      expect(button.domNode.classList.contains("small-text")).toBe(false);
    });

    it("renders the -/+ toggle link lists for a togglable building", () => {
      const { button } = buildingBtnHarness();

      expect(button.remove.off1).toBeDefined();
      expect(button.remove.off25).toBeDefined();
      expect(button.remove.offAll).toBeDefined();
      expect(button.add.add1).toBeDefined();
      expect(button.add.add25).toBeDefined();
      expect(button.add.add).toBeDefined();
    });

    it("renders the on/off link when the building is togglable on/off", () => {
      const { button, model } = buildingBtnHarness({ onOff: true });

      expect(button.toggle).toBeDefined();
      expect(button.toggle.link.textContent).toBe(
        model.togglableOnOffLink.title,
      );
    });

    it("renders no on/off link when the building is not togglable on/off", () => {
      const { button } = buildingBtnHarness();

      expect(button.toggle).toBeUndefined();
    });

    it("renders the automation link when the building automates", () => {
      const { button, model } = buildingBtnHarness({ automation: true });

      expect(button.toggleAutomation).toBeDefined();
      expect(button.toggleAutomation.link.textContent).toBe(
        model.toggleAutomationLink.title,
      );
    });
  });

  describe("sell", () => {
    it("sells through the controller with the clicked event and the model", () => {
      const { button, model, controller } = buildingBtnHarness({
        afterFetch: (m) => {
          m.showSellLink = true;
        },
      });
      jest.spyOn(controller, "sell").mockReturnValue(undefined);
      const event = new MouseEvent("click");

      button.sell(event);

      expect(controller.sell).toHaveBeenCalledTimes(1);
      expect(controller.sell).toHaveBeenCalledWith(event, model);
    });

    it("routes a click on the sell link through the controller", () => {
      const { button, controller } = buildingBtnHarness({
        afterFetch: (m) => {
          m.showSellLink = true;
        },
      });
      jest.spyOn(controller, "sell").mockReturnValue(undefined);

      button.sellHref.link.dispatchEvent(new MouseEvent("click"));

      expect(controller.sell).toHaveBeenCalledTimes(1);
    });
  });

  describe("toggle link lists", () => {
    it.each([
      ["off1", "off", null],
      ["off25", "off", 25],
      ["offAll", "offAll", null],
      ["add1", "on", null],
      ["add25", "on", 25],
      ["add", "onAll", null],
    ])(
      "routes a click on %s through the controller",
      (linkId, method, amount) => {
        const { button, model, controller } = buildingBtnHarness();
        controller[method] = jest.fn();

        button[method === "off" || method === "offAll" ? "remove" : "add"][
          linkId
        ].link.dispatchEvent(new MouseEvent("click", { bubbles: true }));

        if (amount === null) {
          expect(controller[method]).toHaveBeenCalledWith(model);
        } else {
          expect(controller[method]).toHaveBeenCalledWith(model, amount);
        }
      },
    );
  });

  describe("update", () => {
    it("is a safe no-op when called before the button is rendered", () => {
      const game = {
        bld: { get: jest.fn(() => ({ name: "hut", val: 1, on: 0 })) },
        resPool: { hasRes: jest.fn(() => true) },
        opts: { highlightUnavailable: false },
        isReadOnly: jest.fn(() => false),
      };
      const controller = new com.nuclearunicorn.game.ui.BuildingBtnController(
        game,
      );
      const button = new com.nuclearunicorn.game.ui.BuildingBtn(
        { building: "hut", controller },
        game,
      );

      expect(() => button.update()).not.toThrow();
    });

    it("skips the building-dependent work when the model has no metadata", () => {
      // renderLinks cannot survive without metadata (it reads building.val),
      // so strip it after the initial render to reach update()'s own guard:
      const { button, model } = buildingBtnHarness();

      model.metadata = undefined;
      expect(() => button.update()).not.toThrow();
    });

    it("shrinks the font once the building count passes 9", () => {
      const { button } = buildingBtnHarness({ building: { val: 10 } });

      expect(button.domNode.style.fontSize).toBe("90%");
    });

    it("keeps the normal font at 9 buildings or fewer", () => {
      const { button } = buildingBtnHarness({ building: { val: 9 } });

      expect(button.domNode.style.fontSize).toBe("");
    });

    it("marks an active building with bldEnabled", () => {
      const { button } = buildingBtnHarness({ building: { on: 2 } });

      expect(button.domNode.classList.contains("bldEnabled")).toBe(true);
    });

    it("marks a starved converter with bldlackResConvert instead of bldEnabled", () => {
      const { button } = buildingBtnHarness({
        building: { on: 2, lackResConvert: true },
      });

      expect(button.domNode.classList.contains("bldlackResConvert")).toBe(true);
      expect(button.domNode.classList.contains("bldEnabled")).toBe(false);
    });

    it("enables the +1 link only while the building is not fully on", () => {
      const { button: partiallyOn } = buildingBtnHarness({
        building: { val: 5, on: 3 },
      });
      const { button: fullyOn } = buildingBtnHarness({
        building: { val: 5, on: 5 },
      });

      expect(partiallyOn.add.add1.link.classList.contains("enabled")).toBe(
        true,
      );
      expect(fullyOn.add.add1.link.classList.contains("enabled")).toBe(false);
    });

    it("follows on/off link title changes", () => {
      const { button, model } = buildingBtnHarness({ onOff: true });
      model.togglableOnOffLink.title = "on now";

      button.update();

      expect(button.toggle.link.textContent).toBe("on now");
    });

    it("follows automation link title changes even at zero buildings", () => {
      const { button, model } = buildingBtnHarness({
        automation: true,
        building: { val: 0 },
      });
      model.toggleAutomationLink.title = "auto off";

      button.update();

      expect(button.toggleAutomation.link.textContent).toBe("auto off");
    });
  });
});
