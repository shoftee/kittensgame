// Re-exports the game namespaces populated by the jest bootloader
// (test/setup.js), so tests can use module imports instead of globals.
const { classes, com, mixin, dojo } = globalThis;

module.exports = { classes, com, mixin, dojo };
