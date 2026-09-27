// Unit tests for the registerClass shim that maps a dotted class path to a
// global identity (the bridge for dojo.declare -> ES2015 class migrations).
describe("registerClass", () => {
  test("registers a class under a dotted path, creating missing segments", () => {
    class Sample {}
    registerClass("classes.game.Sample", Sample);

    expect(classes.game.Sample).toBe(Sample);
  });

  test("re-registers over an existing leaf", () => {
    class A {}
    class B {}
    registerClass("classes.Thing", A);
    registerClass("classes.Thing", B);

    expect(classes.Thing).toBe(B);
  });
});
