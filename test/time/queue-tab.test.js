// Unit tests for classes.tab.QueueTab (mobile-only tab view).
import { classes } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";
import { createFakeGame } from "../helpers/fake-game";

describe("classes.tab.QueueTab", () => {
  let game;
  let tab;

  beforeEach(() => {
    game = createFakeGame();
    game.time = { queue: { queueLength: jest.fn(() => 0) } };
    tab = new classes.tab.QueueTab({ name: "Queue", id: "Queue" }, game);
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.tab.QueueTab");
  });

  it("inherits from com.nuclearunicorn.game.ui.tab", () => {
    expect(tab).toBeInstanceOf(com.nuclearunicorn.game.ui.tab);
  });

  describe("update", () => {
    it("delegates to updateTab", () => {
      const spy = jest.spyOn(tab, "updateTab");
      tab.update();
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe("updateTab", () => {
    it("sets the tab name from the i18n key with the queue length", () => {
      game.time.queue.queueLength.mockReturnValue(0);
      tab.updateTab();
      expect(tab.tabName).toBe("$tab.name.queue$(0)");
    });

    it("reflects a non-empty queue in the tab name", () => {
      game.time.queue.queueLength.mockReturnValue(2);
      tab.updateTab();
      expect(tab.tabName).toBe("$tab.name.queue$(2)");
    });

    it("writes the tab name into the DOM node when attached", () => {
      const domNode = document.createElement("div");
      tab.domNode = domNode;
      tab.updateTab();
      expect(domNode.innerHTML).toBe("$tab.name.queue$(0)");
    });

    it("leaves the DOM node untouched when none is attached", () => {
      tab.domNode = null;
      expect(() => tab.updateTab()).not.toThrow();
    });

    it("publishes ui/refreshTabNames with the game", () => {
      const events = [];
      const handle = subscribe("ui/refreshTabNames", (payload) =>
        events.push(payload),
      );
      tab.updateTab();
      unsubscribe(handle);
      // The publish site wraps the game in an array payload.
      expect(events).toEqual([[game]]);
    });
  });
});
