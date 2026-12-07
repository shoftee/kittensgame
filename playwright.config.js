// Playwright config for kittens-game e2e tests.
// The dev server is Vite (yarn start) on port 5173.
const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./test/e2e",
  globalSetup: require.resolve("./test/e2e/global-setup.js"),
  timeout: 30000,
  workers: 3,
  use: {
    baseURL: "http://localhost:5173",
    headless: true,
    actionTimeout: 10000,
  },
  // boot the dev server automatically for the run
  webServer: {
    command: "yarn start",
    url: "http://localhost:5173",
    reuseExistingServer: true,
    timeout: 30000,
  },
  reporter: [["list"]],
});
