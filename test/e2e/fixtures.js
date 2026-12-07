const base = require("@playwright/test");
const {
  observeErrors,
  expectNoRealErrors,
  interceptCoinGecko,
} = require("./helpers");

const test = base.test.extend({
  coinGecko: [
    async ({ page }, use) => {
      await interceptCoinGecko(page);
      await use(undefined);
    },
    { auto: true },
  ],
  consoleErrors: [
    async ({ page }, use) => {
      const consoleErrors = observeErrors(page);
      await use(consoleErrors);
      const expectsConsoleNoise = test
        .info()
        .tags.some((t) => t.replace(/^@/, "") === "allow-console-errors");
      if (!expectsConsoleNoise) {
        expectNoRealErrors(consoleErrors);
      }
    },
    { auto: true },
  ],
});

module.exports = { test, expect: base.expect };
