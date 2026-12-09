// Unit tests for QueueTab (mobile-only tab view).
import { createFakeGame } from "@/test/helpers/fake-game";
import { Tab } from "@/src/components/Tab";
import { QueueTab } from "@/src/tabs/QueueTab";

describe("QueueTab", () => {
  let game;
  let tab;

  beforeEach(() => {
    game = createFakeGame();
    game.time = { queue: { queueLength: jest.fn(() => 0) } };
    tab = new QueueTab({ name: "Queue", id: "Queue" }, game);
  });

  it("inherits from Tab", () => {
    expect(tab).toBeInstanceOf(Tab);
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
