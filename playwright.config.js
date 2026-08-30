// Playwright config for kittens-game e2e tests.
// The dev server is http-server (yarn start) on port 8080.
const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./test/e2e",
  timeout: 5000,
  workers: 3,
  use: {
    baseURL: "http://localhost:8080",
    headless: true,
  },
  // boot the dev server automatically for the run
  webServer: {
    command: "npx http-server -p 8080",
    url: "http://localhost:8080",
    reuseExistingServer: true,
    timeout: 30000,
  },
  reporter: [["list"]],
});
