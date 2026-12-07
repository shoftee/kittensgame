// Unit tests for the core.js building button views: BuildingStackableBtn
// (re-renders the page after a click) and BuildingResearchBtn (an empty
// subclass that only registers the dotted name).
import { com } from "../helpers/namespaces";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";
import { createFakeGame } from "../helpers/fake-game";

function buildingButtonHarness(ViewClass) {
  const game = createFakeGame();
  // BuildingBtnController fetches its metadata from the buildings manager:
  game.bld.get = jest.fn((name) => ({
    name,
    val: 1,
    on: 0,
    description: "hut description",
    prices: [{ name: "wood", val: 100 }],
    effects: {},
  }));
  const controller = new com.nuclearunicorn.game.ui.BuildingBtnController(game);
  const model = controller.fetchModel({
    name: "hut",
    building: "hut",
    prices: [{ name: "wood", val: 100 }],
  });
  const button = new ViewClass(
    {
      id: "hut",
      building: "hut",
      controller,
    },
    game,
  );
  const container = document.createElement("div");
  button.render(container);
  return { game, button, model, container };
}

describe("com.nuclearunicorn.game.ui.BuildingStackableBtn", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installDojoStubs(
      "create",
      "classes",
      "style",
      "connect",
      "partial",
      "destroy",
      "place",
    );
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.BuildingStackableBtn");
  });

  it("inherits from BuildingBtn", () => {
    const { button } = buildingButtonHarness(
      com.nuclearunicorn.game.ui.BuildingStackableBtn,
    );
    expect(button).toBeInstanceOf(com.nuclearunicorn.game.ui.BuildingBtn);
  });

  describe("onClick", () => {
    it("buys through the controller and re-renders the page", async () => {
      const { game, button } = buildingButtonHarness(
        com.nuclearunicorn.game.ui.BuildingStackableBtn,
      );
      jest.spyOn(button.controller, "buyItem").mockReturnValue({
        itemBought: true,
        reason: "paid-for",
      });
      const container = document.createElement("div");
      button.render(container);

      button.domNode.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(button.controller.buyItem).toHaveBeenCalledTimes(1);
      expect(game.render).toHaveBeenCalled();
    });

    it("re-renders the page even when the buy was refused", async () => {
      const { game, button } = buildingButtonHarness(
        com.nuclearunicorn.game.ui.BuildingStackableBtn,
      );
      jest.spyOn(button.controller, "buyItem").mockReturnValue({
        itemBought: false,
        reason: "cannot-afford",
      });
      const container = document.createElement("div");
      button.render(container);

      button.domNode.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(game.render).toHaveBeenCalled();
    });
  });
});

describe("com.nuclearunicorn.game.ui.BuildingResearchBtn", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installDojoStubs(
      "create",
      "classes",
      "style",
      "connect",
      "partial",
      "destroy",
      "place",
    );
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.BuildingResearchBtn");
  });

  it("inherits from BuildingBtn and behaves exactly like it", () => {
    const { button } = buildingButtonHarness(
      com.nuclearunicorn.game.ui.BuildingResearchBtn,
    );
    expect(button).toBeInstanceOf(com.nuclearunicorn.game.ui.BuildingBtn);
    // No overrides: the prototype chain must not add any own methods beyond
    // the declare harness's standard plumbing (getInherited/inherited/etc.).
    const harnessPlumbing = [
      "statics",
      "getInherited",
      "isInstanceOf",
      "inherited",
      "__inherited",
    ];
    const ownProps = Object.getOwnPropertyNames(
      com.nuclearunicorn.game.ui.BuildingResearchBtn.prototype,
    ).filter(
      (p) =>
        p !== "constructor" &&
        p !== "declaredClass" &&
        !harnessPlumbing.includes(p),
    );
    expect(ownProps).toEqual([]);
  });
});
