// Unit tests for withFeedbackAll (src/components/WButton.tsx) — the wrapper
// that repaints a button after one of its segment links fires.
const { withFeedbackAll } = require("@/src/components/WButton.tsx");

describe("withFeedbackAll", () => {
  let forceUpdate;

  beforeEach(() => {
    forceUpdate = jest.fn();
  });

  it("repaints after a segment handler runs", () => {
    const segment = { title: "x", handler: jest.fn() };

    const [wrapped] = withFeedbackAll([segment], forceUpdate);
    wrapped.handler();

    expect(segment.handler).toHaveBeenCalledTimes(1);
    expect(forceUpdate).toHaveBeenCalledTimes(1);
  });

  it("hands the segment a callback that repaints once it reports a purchase", () => {
    let received;
    const segment = {
      title: "x",
      handler: (event, callback) => {
        received = callback;
      },
    };

    const [wrapped] = withFeedbackAll([segment], forceUpdate);
    wrapped.handler();

    expect(received).toEqual(expect.any(Function));
    forceUpdate.mockClear();

    received({ itemBought: true, reason: "paid-for" });

    expect(forceUpdate).toHaveBeenCalledTimes(1);
  });

  it("does not repaint again when the callback reports a failure", () => {
    let received;
    const segment = {
      title: "x",
      handler: (event, callback) => {
        received = callback;
      },
    };

    const [wrapped] = withFeedbackAll([segment], forceUpdate);
    wrapped.handler();
    forceUpdate.mockClear();

    received({ itemBought: false, reason: "cannot-afford" });

    expect(forceUpdate).not.toHaveBeenCalled();
  });

  it("keeps every other segment field", () => {
    const segment = {
      title: "x10",
      id: "x10Link",
      cssClass: "rightestLink",
      tooltip: "twenty",
      visible: true,
      handler: jest.fn(),
    };

    const [wrapped] = withFeedbackAll([segment], forceUpdate);

    expect(wrapped.title).toBe("x10");
    expect(wrapped.id).toBe("x10Link");
    expect(wrapped.cssClass).toBe("rightestLink");
    expect(wrapped.tooltip).toBe("twenty");
    expect(wrapped.visible).toBe(true);
  });

  it("wraps the segments inside a nested dropdown list too", () => {
    const inner = { title: "x10", handler: jest.fn() };
    const outer = { title: "x", handler: jest.fn() };

    const [entry] = withFeedbackAll([[outer, inner]], forceUpdate);

    expect(Array.isArray(entry)).toBe(true);
    expect(entry).toHaveLength(2);
    entry[1].handler();
    expect(inner.handler).toHaveBeenCalledTimes(1);
    expect(forceUpdate).toHaveBeenCalledTimes(1);
  });
});
