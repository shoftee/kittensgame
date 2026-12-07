const { test, expect } = require("@playwright/test");
const { loadGame } = require("./helpers");

test("no external services contacted on localhost", async ({ page }) => {
  const external = [];
  page.on("request", (req) => {
    const u = req.url();
    if (/googletagmanager|google-analytics|kiwiirc|crowdin\.com/.test(u)) {
      external.push(u);
    }
  });
  await loadGame(page);
  expect(external).toEqual([]);
});
