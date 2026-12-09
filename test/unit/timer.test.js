// Unit tests for classes.game.Timer.
// The Timer is a plain ES2015 class (no dojo, no game dependencies), so these
// exercise it directly.
import { Timer } from "@/src/game/Timer";

describe("classes.game.Timer", () => {
  describe("constructor", () => {
    it("starts with empty handler lists and zeroed counters", () => {
      const t = new Timer();
      expect(t.handlers).toEqual([]);
      expect(t.scheduledHandlers).toEqual([]);
      expect(t.ticksTotal).toBe(0);
      expect(t.timestampStart).toBe(null);
      expect(t.totalUpdateTime).toBe(null);
      expect(t.currentTime).toBe(0);
      expect(t.averageTime).toBe(0);
    });
  });

  describe("addEvent / update", () => {
    it("fires immediately, then once per `frequency` ticks", () => {
      const t = new Timer();
      const handler = jest.fn();
      t.addEvent(handler, 3);

      // phase starts at 0 -> fires on the first update, then every 3rd.
      t.update();
      expect(handler).toHaveBeenCalledTimes(1);

      t.update();
      t.update();
      expect(handler).toHaveBeenCalledTimes(1);

      t.update();
      expect(handler).toHaveBeenCalledTimes(2);
    });

    it("tracks each handler's phase independently", () => {
      const t = new Timer();
      const every1 = jest.fn();
      const every3 = jest.fn();
      t.addEvent(every1, 1);
      t.addEvent(every3, 3);

      t.update();
      expect(every1).toHaveBeenCalledTimes(1);
      expect(every3).toHaveBeenCalledTimes(1);

      t.update();
      expect(every1).toHaveBeenCalledTimes(2);
      expect(every3).toHaveBeenCalledTimes(1);

      t.update();
      expect(every1).toHaveBeenCalledTimes(3);
      expect(every3).toHaveBeenCalledTimes(1); // next fire on tick 4
    });

    it("supports multiple handlers registered at the same frequency", () => {
      const t = new Timer();
      const a = jest.fn();
      const b = jest.fn();
      t.addEvent(a, 2);
      t.addEvent(b, 2);

      t.update();
      expect(a).toHaveBeenCalledTimes(1);
      expect(b).toHaveBeenCalledTimes(1);

      t.update();
      expect(a).toHaveBeenCalledTimes(1);
      expect(b).toHaveBeenCalledTimes(1);
    });
  });

  describe("scheduleEvent / updateScheduledEvents", () => {
    it("runs scheduled handlers once on the next updateScheduledEvents", () => {
      const t = new Timer();
      const handler = jest.fn();
      t.scheduleEvent(handler);

      // Not run by the regular tick loop:
      t.update();
      expect(handler).not.toHaveBeenCalled();

      t.updateScheduledEvents();
      expect(handler).toHaveBeenCalledTimes(1);

      // Drained after the run:
      t.updateScheduledEvents();
      expect(handler).toHaveBeenCalledTimes(1);
    });

    it("runs scheduled handlers in registration order", () => {
      const t = new Timer();
      const order = [];
      t.scheduleEvent(() => order.push("first"));
      t.scheduleEvent(() => order.push("second"));

      t.updateScheduledEvents();
      expect(order).toEqual(["first", "second"]);
    });
  });

  describe("beforeUpdate / afterUpdate timing", () => {
    // The Timer reads wall-clock via `new Date().getTime()`, so the spy must
    // target Date.prototype.getTime (Date.now is a different call path).
    let getTimeSpy;

    afterEach(() => {
      getTimeSpy.mockRestore();
    });

    it("measures per-tick duration between beforeUpdate and afterUpdate", () => {
      const t = new Timer();
      getTimeSpy = jest.spyOn(Date.prototype, "getTime");

      getTimeSpy.mockReturnValue(1000);
      t.beforeUpdate();
      expect(t.timestampStart).toBe(1000);

      getTimeSpy.mockReturnValue(1007);
      t.afterUpdate();

      expect(t.ticksTotal).toBe(1);
      expect(t.currentTime).toBe(7);
      expect(t.averageTime).toBe(7);
    });

    it("keeps a running average across ticks", () => {
      const t = new Timer();
      getTimeSpy = jest.spyOn(Date.prototype, "getTime");

      getTimeSpy.mockReturnValue(1000);
      t.beforeUpdate();
      getTimeSpy.mockReturnValue(1004); // 4ms tick
      t.afterUpdate();

      getTimeSpy.mockReturnValue(2000);
      t.beforeUpdate();
      getTimeSpy.mockReturnValue(2010); // 10ms tick
      t.afterUpdate();

      expect(t.ticksTotal).toBe(2);
      expect(t.currentTime).toBe(10);
      expect(t.averageTime).toBe(7); // round((4 + 10) / 2)
    });
  });
});
