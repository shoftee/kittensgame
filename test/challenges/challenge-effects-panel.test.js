// Unit tests for classes.ui.ChallengeEffectsPanel.
import { classes, com } from "../helpers/namespaces";
import {
  expectRegistered,
  stubDojoCreate,
  stubDojoClasses,
  stubDojoDestroy,
  stubDojoAttr,
  stubDojoEmpty,
} from "../helpers/dojo";

describe("classes.ui.ChallengeEffectsPanel", () => {
  let restoreDojoCreate;
  let restoreDojoClasses;
  let restoreDojoDestroy;
  let restoreDojoAttr;
  let restoreDojoEmpty;
  let game;
  let panel;

  beforeEach(() => {
    restoreDojoCreate = stubDojoCreate();
    restoreDojoClasses = stubDojoClasses();
    restoreDojoDestroy = stubDojoDestroy();
    restoreDojoAttr = stubDojoAttr();
    restoreDojoEmpty = stubDojoEmpty();

    game = createFakeGame();
    panel = new classes.ui.ChallengeEffectsPanel();
    panel.game = game;
  });

  afterEach(() => {
    restoreDojoCreate();
    restoreDojoClasses();
    restoreDojoDestroy();
    restoreDojoAttr();
    restoreDojoEmpty();
  });

  test("is registered under its dotted path", () => {
    expectRegistered("classes.ui.ChallengeEffectsPanel");
  });

  test("inherits from Panel", () => {
    expect(panel).toBeInstanceOf(com.nuclearunicorn.game.ui.Panel);
  });

  describe("setChallengeName", () => {
    test("sets challengeName and name with localized label", () => {
      game.challenges.getChallenge.mockReturnValue({ label: "Test Challenge" });

      panel.setChallengeName("testChallenge");

      expect(panel.challengeName).toBe("testChallenge");
      expect(panel.name).toContain("$challendge.effects.panel.label$");
    });
  });

  describe("render", () => {
    test("creates listElement ul in content", () => {
      const container = document.createElement("div");
      panel.render(container);

      expect(panel.listElement).toBeDefined();
      expect(panel.listElement.tagName).toBe("UL");
      expect(container.querySelector("ul")).toBe(panel.listElement);
    });

    test("calls generateEffectsList", () => {
      const container = document.createElement("div");
      panel.generateEffectsList = jest.fn();

      panel.render(container);

      expect(panel.generateEffectsList).toHaveBeenCalled();
    });
  });

  describe("generateEffectsList", () => {
    test("clears list and returns early when challenge is not unlocked", () => {
      panel.listElement = document.createElement("ul");
      const li = document.createElement("li");
      li.textContent = "old effect";
      panel.listElement.appendChild(li);

      game.challenges.getChallenge.mockReturnValue({ unlocked: false });

      panel.generateEffectsList();

      expect(panel.listElement.childNodes.length).toBe(0);
    });

    test("creates li elements for each visible effect", () => {
      panel.listElement = document.createElement("ul");
      game.challenges.getChallenge.mockReturnValue({
        unlocked: true,
        effects: { effect1: 10, effect2: 20 },
        totalEffectsCached: { effect1: 10, effect2: 20 },
      });
      game.getEffectDisplayParams
        .mockReturnValueOnce({
          displayEffectName: "Effect 1",
          displayEffectValue: "10",
        })
        .mockReturnValueOnce({
          displayEffectName: "Effect 2",
          displayEffectValue: "20",
        });

      panel.generateEffectsList();

      const lis = panel.listElement.querySelectorAll("li");
      expect(lis.length).toBe(2);
      expect(lis[0].innerHTML).toBe("Effect 1: 10");
      expect(lis[1].innerHTML).toBe("Effect 2: 20");
    });

    test("skips effects with null displayParams", () => {
      panel.listElement = document.createElement("ul");
      game.challenges.getChallenge.mockReturnValue({
        unlocked: true,
        effects: { effect1: 10, effect2: 20 },
        totalEffectsCached: { effect1: 10, effect2: 20 },
      });
      game.getEffectDisplayParams
        .mockReturnValueOnce({
          displayEffectName: "Effect 1",
          displayEffectValue: "10",
        })
        .mockReturnValueOnce(null);

      panel.generateEffectsList();

      const lis = panel.listElement.querySelectorAll("li");
      expect(lis.length).toBe(1);
      expect(lis[0].innerHTML).toBe("Effect 1: 10");
    });

    test("reuses existing DOM nodes when content unchanged", () => {
      panel.listElement = document.createElement("ul");
      const li1 = document.createElement("li");
      li1.innerHTML = "Effect 1: 10";
      panel.listElement.appendChild(li1);

      game.challenges.getChallenge.mockReturnValue({
        unlocked: true,
        effects: { effect1: 10 },
        totalEffectsCached: { effect1: 10 },
      });
      game.getEffectDisplayParams.mockReturnValue({
        displayEffectName: "Effect 1",
        displayEffectValue: "10",
      });

      panel.generateEffectsList();

      expect(panel.listElement.childNodes[0]).toBe(li1);
    });

    test("updates existing DOM nodes when content changed", () => {
      panel.listElement = document.createElement("ul");
      const li1 = document.createElement("li");
      li1.innerHTML = "Old Content";
      panel.listElement.appendChild(li1);

      game.challenges.getChallenge.mockReturnValue({
        unlocked: true,
        effects: { effect1: 10 },
        totalEffectsCached: { effect1: 10 },
      });
      game.getEffectDisplayParams.mockReturnValue({
        displayEffectName: "Effect 1",
        displayEffectValue: "10",
      });

      panel.generateEffectsList();

      expect(li1.innerHTML).toBe("Effect 1: 10");
    });

    test("destroys excess DOM nodes when fewer effects than before", () => {
      panel.listElement = document.createElement("ul");
      const li1 = document.createElement("li");
      li1.innerHTML = "Effect 1: 10";
      const li2 = document.createElement("li");
      li2.innerHTML = "Effect 2: 20";
      panel.listElement.appendChild(li1);
      panel.listElement.appendChild(li2);

      game.challenges.getChallenge.mockReturnValue({
        unlocked: true,
        effects: { effect1: 10 },
        totalEffectsCached: { effect1: 10 },
      });
      game.getEffectDisplayParams.mockReturnValue({
        displayEffectName: "Effect 1",
        displayEffectValue: "10",
      });

      panel.generateEffectsList();

      expect(panel.listElement.childNodes.length).toBe(1);
      expect(panel.listElement.childNodes[0]).toBe(li1);
    });
  });

  describe("update", () => {
    test("calls generateEffectsList", () => {
      panel.generateEffectsList = jest.fn();

      panel.update();

      expect(panel.generateEffectsList).toHaveBeenCalled();
    });

    test("sets visible to true when detailedChallengeInfo is true and list has children", () => {
      panel.listElement = document.createElement("ul");
      panel.listElement.appendChild(document.createElement("li"));
      game.detailedChallengeInfo = true;

      // Call the actual generateEffectsList but make it a no-op
      panel.generateEffectsList = jest.fn();

      panel.setVisible = jest.fn();
      panel.update();

      expect(panel.setVisible).toHaveBeenCalledWith(true);
    });

    test("sets visible to false when detailedChallengeInfo is false", () => {
      panel.listElement = document.createElement("ul");
      panel.listElement.appendChild(document.createElement("li"));
      game.detailedChallengeInfo = false;
      panel.setVisible = jest.fn();

      panel.update();

      expect(panel.setVisible).toHaveBeenCalledWith(false);
    });

    test("sets visible to false when list is empty", () => {
      panel.listElement = document.createElement("ul");
      game.detailedChallengeInfo = true;
      panel.setVisible = jest.fn();

      panel.update();

      expect(panel.setVisible).toHaveBeenCalledWith(false);
    });
  });
});

function createFakeGame() {
  return {
    challenges: {
      getChallenge: jest.fn(() => ({
        unlocked: false,
        effects: {},
        totalEffectsCached: {},
      })),
    },
    getEffectDisplayParams: jest.fn(() => null),
    detailedChallengeInfo: false,
  };
}
