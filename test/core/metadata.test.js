// Unit tests for classes.Metadata.
import { classes } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";

describe("classes.Metadata", () => {
  test("is registered under its dotted path", () => {
    expectRegistered("classes.Metadata");
  });

  test("constructor should throw when no metadata is provided", () => {
    expect(() => new classes.Metadata()).toThrow(
      "Building metadata must be provided for classes.Building instance",
    );
    expect(() => new classes.Metadata(null)).toThrow();
    expect(() => new classes.Metadata(undefined)).toThrow();
    expect(() => new classes.Metadata(0)).toThrow();
  });

  test("constructor stores the provided metadata", () => {
    const meta = { name: "hut", val: 3 };
    const wrapper = new classes.Metadata(meta);

    expect(wrapper.meta).toBe(meta);
  });

  test("getMeta returns the wrapped metadata", () => {
    const meta = { name: "hut" };
    const wrapper = new classes.Metadata(meta);

    expect(wrapper.getMeta()).toBe(meta);
  });

  test("get reads attributes from the wrapped metadata", () => {
    const wrapper = new classes.Metadata({ name: "library", val: 2, on: 1 });

    expect(wrapper.get("name")).toBe("library");
    expect(wrapper.get("val")).toBe(2);
    expect(wrapper.get("on")).toBe(1);
  });

  test("get returns undefined for missing attributes", () => {
    const wrapper = new classes.Metadata({});

    expect(wrapper.get("nope")).toBeUndefined();
  });

  test("set writes attributes into the wrapped metadata", () => {
    const meta = { val: 0 };
    const wrapper = new classes.Metadata(meta);

    wrapper.set("val", 42);

    expect(meta.val).toBe(42);
    expect(wrapper.get("val")).toBe(42);
  });

  test("set can introduce new attributes", () => {
    const wrapper = new classes.Metadata({});

    wrapper.set("unlocked", true);

    expect(wrapper.get("unlocked")).toBe(true);
  });
});
