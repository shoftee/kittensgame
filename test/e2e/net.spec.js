const { test, expect } = require("@playwright/test");
const { waitForGamePage } = require("./helpers");

test("no external services contacted on localhost", async ({ page }) => {
  const external = [];
  page.on("request", (req) => {
    const u = req.url();
    if (/googletagmanager|google-analytics|kiwiirc|crowdin\.com/.test(u)) {
      external.push(u);
    }
  });
  await page.goto("/");
  await waitForGamePage(page);
  expect(external).toEqual([]);
});
