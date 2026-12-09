// Re-exports the game namespaces populated by the jest bootloader
// (test/setup.js), so tests can use module imports instead of globals.
const { classes, com, mixin } = globalThis;

// Resolves a dotted path against the bootloader globals and asserts the
// class is registered there with a matching declaredClass.
function expectRegistered(dottedPath) {
  const ctor = dottedPath
    .split(".")
    .reduce((ns, part) => ns?.[part], globalThis);

  expect(ctor).toBeDefined();
  expect(ctor.prototype.declaredClass).toBe(dottedPath);
}

module.exports = { classes, com, mixin, expectRegistered };
