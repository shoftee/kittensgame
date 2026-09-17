// E2E: the calendar UI in the top bar — the #calendarDiv year/season/day
// line (bare season title before the calendar tech), weather suffixes,
// huge-year formatting, the document.title mirror, the #calendarSign cycle
// glyph (astronomy-gated), and the astronomical-event observe button.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  expectNoRealErrors,
  interceptCoinGecko,
} = require("../helpers");
const { calendarDiv, calendarSign, observeBtn } = require("./helpers");

test.describe("Calendar UI", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test("shows only the season title before calendar tech is researched", async ({
    page,
  }) => {
    await page.evaluate(() => game.ui.updateCalendar());

    await expect(calendarDiv(page)).toHaveText("Spring");
    // The full year line and title mirror are tech-gated too.
    await expect(page).toHaveTitle(
      "Kittens Game - a Dark Souls of incremental gaming",
    );
  });

  test("shows the full year line once calendar tech is researched", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("calendar").researched = true;
      game.ui.updateCalendar();
    });

    await expect(calendarDiv(page)).toHaveText("Year 0 - Spring, day 0");
    await expect(page).toHaveTitle("Kittens Game - Year 0 - Spring, day 0");
  });

  test("reflects the year, season and day as the calendar advances", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("calendar").researched = true;
      game.calendar.year = 3;
      game.calendar.season = 2;
      game.calendar.day = 55;
      game.ui.updateCalendar();
    });

    await expect(calendarDiv(page)).toHaveText("Year 3 - Autumn, day 55");
  });

  test("appends the weather suffix once weather is set", async ({ page }) => {
    await page.evaluate(() => {
      game.science.get("calendar").researched = true;
      game.calendar.year = 4;
      game.calendar.season = 2;
      game.calendar.day = 55;
    });

    await page.evaluate(() => {
      game.calendar.weather = "warm";
      game.ui.updateCalendar();
    });
    await expect(calendarDiv(page)).toHaveText(
      "Year 4 - Autumn (warm), day 55",
    );

    await page.evaluate(() => {
      game.calendar.weather = "cold";
      game.ui.updateCalendar();
    });
    await expect(calendarDiv(page)).toHaveText(
      "Year 4 - Autumn (cold), day 55",
    );
  });

  test("shortens the year display once the year passes the display threshold", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("calendar").researched = true;
      game.calendar.year = 250000;
      game.ui.updateCalendar();
    });

    await expect(calendarDiv(page)).toHaveText("Year 250K - Spring, day 0");
  });

  test("shows the cycle sign once astronomy is researched", async ({
    page,
  }) => {
    await expect(calendarSign(page)).toHaveText("");

    await page.evaluate(() => {
      // The sign update runs inside the calendar-tech branch of updateCalendar.
      game.science.get("calendar").researched = true;
      game.science.get("astronomy").researched = true;
      game.ui.updateCalendar();
    });
    // Charon glyph in cycle-year 0 gets the first cycle color.
    await expect(calendarSign(page)).toHaveText("⍙ ");
    await expect(calendarSign(page)).toHaveCSS("color", "rgb(160, 0, 0)");

    await page.evaluate(() => {
      game.calendar.cycleYear = 3;
      game.ui.updateCalendar();
    });
    await expect(calendarSign(page)).toHaveCSS("color", "rgb(1, 169, 219)");
  });

  test("observe button appears on an astronomical event and observing clears it", async ({
    page,
  }) => {
    await page.evaluate(() => {
      // Astronomy unlocks astronomical events; rand() = 0 always rolls one.
      game.science.get("astronomy").researched = true;
      game.calendar.randOrig = game.rand;
      game.rand = () => 0;
    });

    await expect(observeBtn(page)).toBeVisible({ timeout: 5000 });
    await expect(observeBtn(page)).toHaveValue("Observe the sky");

    await page.evaluate(() => {
      game.rand = game.calendar.randOrig;
      delete game.calendar.randOrig;
    });

    await observeBtn(page).click();
    await expect(observeBtn(page)).toHaveCount(0);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
