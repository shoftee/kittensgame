const { chromium } = require("@playwright/test");

module.exports = async function globalSetup(config) {
  const baseURL =
    config.projects[0]?.use?.baseURL ??
    config.use?.baseURL ??
    "http://localhost:5173";
  const browser = await chromium.launch();
  const page = await browser.newPage();
  try {
    await page.goto(baseURL + "/", { waitUntil: "load", timeout: 60000 });
    await page.waitForFunction(
      () => game && game.calendar && typeof game.calendar.day === "number",
      null,
      { timeout: 60000 },
    );
  } finally {
    await browser.close();
  }
};
