// Unit tests for Metadata.
import { Metadata } from "@/src/managers/BuildingsManager";

describe("Metadata", () => {
  it("constructor throws when no metadata is provided", () => {
    expect(() => new Metadata()).toThrow(
      "Building metadata must be provided for classes.Building instance",
    );
    expect(() => new Metadata(null)).toThrow();
    expect(() => new Metadata(undefined)).toThrow();
    expect(() => new Metadata(0)).toThrow();
  });

  it("constructor stores the provided metadata", () => {
    const meta = { name: "hut", val: 3 };
    const wrapper = new Metadata(meta);

    expect(wrapper.meta).toBe(meta);
  });

  it("getMeta returns the wrapped metadata", () => {
    const meta = { name: "hut" };
    const wrapper = new Metadata(meta);

    expect(wrapper.getMeta()).toBe(meta);
  });

  it("get reads attributes from the wrapped metadata", () => {
    const wrapper = new Metadata({ name: "library", val: 2, on: 1 });

    expect(wrapper.get("name")).toBe("library");
    expect(wrapper.get("val")).toBe(2);
    expect(wrapper.get("on")).toBe(1);
  });

  it("get returns undefined for missing attributes", () => {
    const wrapper = new Metadata({});

    expect(wrapper.get("nope")).toBeUndefined();
  });

  it("set writes attributes into the wrapped metadata", () => {
    const meta = { val: 0 };
    const wrapper = new Metadata(meta);

    wrapper.set("val", 42);

    expect(meta.val).toBe(42);
    expect(wrapper.get("val")).toBe(42);
  });

  it("set can introduce new attributes", () => {
    const wrapper = new Metadata({});

    wrapper.set("unlocked", true);

    expect(wrapper.get("unlocked")).toBe(true);
  });
});
