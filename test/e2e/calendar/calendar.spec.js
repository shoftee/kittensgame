// E2E: the calendar UI in the top bar — the #calendarDiv year/season/day
// line (bare season title before the calendar tech), weather suffixes,
// huge-year formatting, the document.title mirror, the #calendarSign cycle
// glyph (astronomy-gated), and the astronomical-event observe button.
const { test, expect } = require("../fixtures");
const { loadGame } = require("../helpers");
const {
  calendarDiv,
  calendarSign,
  observeBtn,
  refreshTooltip,
  readCycleTooltip,
} = require("./helpers");

test.describe("Calendar UI", () => {
  test.beforeEach(async ({ page }) => {
    await loadGame(page);
  });

  test("shows only the season title before calendar tech is researched", async ({
    page,
  }) => {
    await page.evaluate(() => game.ui.update());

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
      game.ui.update();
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
      game.ui.update();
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
      game.ui.update();
    });
    await expect(calendarDiv(page)).toHaveText(
      "Year 4 - Autumn (warm), day 55",
    );

    await page.evaluate(() => {
      game.calendar.weather = "cold";
      game.ui.update();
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
      game.ui.update();
    });

    await expect(calendarDiv(page)).toHaveText("Year 250K - Spring, day 0");
  });

  test("year line tooltip shows the unabbreviated year past the display threshold", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("calendar").researched = true;
      game.calendar.year = 250000;
      game.ui.update();
    });

    await calendarDiv(page).hover();
    await expect(page.locator("#tooltip")).toBeVisible();
    await expect(page.locator("#tooltip")).toHaveText("Year: 250,000");
  });

  test("year line tooltip shows the true year under paradoxal knowledge", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("calendar").researched = true;
      game.science.get("paradoxalKnowledge").researched = true;
      game.calendar.year = 42;
      game.ui.update();
    });

    await calendarDiv(page).hover();
    await expect(page.locator("#tooltip")).toBeVisible();
    await expect(page.locator("#tooltip")).toHaveText("Real year: 42");
  });

  test("year line tooltip shows the full year and a real year lowered by flux", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("calendar").researched = true;
      game.science.get("paradoxalKnowledge").researched = true;
      game.calendar.year = 250000;
      game.time.flux = 5;
      game.ui.update();
    });

    await expect(calendarDiv(page)).toHaveText("Year 250K - Spring, day 0");
    await calendarDiv(page).hover();
    await expect(page.locator("#tooltip")).toBeVisible();
    await expect(page.locator("#tooltip p")).toHaveText([
      "Year: 250,000",
      "Real year: 249,995",
    ]);
  });

  test("year line tooltip truncates the fractional real year mid-year", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("calendar").researched = true;
      game.science.get("paradoxalKnowledge").researched = true;
      game.calendar.year = 250000;
      game.calendar.season = 2;
      game.calendar.day = 50;
      game.ui.update();
    });

    await expect(calendarDiv(page)).toHaveText("Year 250K - Autumn, day 50");
    await calendarDiv(page).hover();
    await expect(page.locator("#tooltip")).toBeVisible();
    await expect(page.locator("#tooltip p")).toHaveText([
      "Year: 250,000",
      "Real year: 250,000",
    ]);
  });

  test("year line shows no tooltip while there is nothing to display", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("calendar").researched = true;
      game.calendar.year = 42;
      game.ui.update();
    });

    await calendarDiv(page).hover();
    await expect(page.locator("#tooltip")).toBeHidden();
  });

  test("shows the cycle sign once astronomy is researched", async ({
    page,
  }) => {
    await expect(calendarSign(page)).toHaveText("");

    await page.evaluate(() => {
      // The sign update runs inside the calendar-tech branch of updateCalendar.
      game.science.get("calendar").researched = true;
      game.science.get("astronomy").researched = true;
      game.ui.update();
    });
    // Charon glyph in cycle-year 0 gets the first cycle color.
    await expect(calendarSign(page)).toHaveText("⍙ ");
    await expect(calendarSign(page)).toHaveCSS("color", "rgb(160, 0, 0)");
    await expect(calendarSign(page)).toHaveCSS("cursor", "pointer");
    await expect(calendarDiv(page)).toHaveCSS("cursor", "pointer");

    await page.evaluate(() => {
      game.calendar.cycleYear = 3;
      game.ui.update();
    });
    await expect(calendarSign(page)).toHaveCSS("color", "rgb(1, 169, 219)");
  });

  test("cycle tooltip shows the cycle title and effect rows under numerology", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("calendar").researched = true;
      game.science.get("astronomy").researched = true;
      game.prestige.getPerk("numerology").researched = true;
      game.calendar.cycle = 1;
      game.calendar.cycleYear = 1;
      game.ui.update();
    });

    await calendarSign(page).hover();
    await expect(page.locator("#tooltip .button_tooltip")).toBeVisible();
    await refreshTooltip(page);
    expect(await readCycleTooltip(page)).toEqual({
      title: "Umbra (Year 1)",
      titleClass: "cycle-title with-effects",
      sections: [
        {
          title: "Cycle Effects:",
          rows: [
            { name: "Hydraulic Fracturer - Oil conversion:", mod: "-25%" },
            { name: "Planet Cracker - Uranium conversion:", mod: "-10%" },
            { name: "HR Harvester - Energy production:", mod: "+50%" },
          ],
        },
      ],
    });
  });

  test("cycle tooltip omits the festival section when no festival is running", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("calendar").researched = true;
      game.science.get("astronomy").researched = true;
      game.prestige.getPerk("numerology").researched = true;
      game.prestige.getPerk("numeromancy").researched = true;
      game.calendar.cycle = 1;
      game.calendar.cycleYear = 1;
      game.calendar.festivalDays = 0;
      game.ui.update();
    });

    await calendarSign(page).hover();
    await expect(page.locator("#tooltip .button_tooltip")).toBeVisible();
    await refreshTooltip(page);
    // The festival section is absent while festivalDays is 0.
    expect(await readCycleTooltip(page)).toEqual({
      title: "Umbra (Year 1)",
      titleClass: "cycle-title with-effects",
      sections: [
        {
          title: "Cycle Effects:",
          rows: [
            { name: "Hydraulic Fracturer - Oil conversion:", mod: "-25%" },
            { name: "Planet Cracker - Uranium conversion:", mod: "-10%" },
            { name: "HR Harvester - Energy production:", mod: "+50%" },
          ],
        },
      ],
    });
  });

  test("cycle tooltip shows festival effect rows while a festival runs", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("calendar").researched = true;
      game.science.get("astronomy").researched = true;
      game.prestige.getPerk("numerology").researched = true;
      game.prestige.getPerk("numeromancy").researched = true;
      game.calendar.cycle = 1;
      game.calendar.cycleYear = 1;
      game.calendar.festivalDays = 10;
      game.ui.update();
    });

    await calendarSign(page).hover();
    await expect(page.locator("#tooltip .button_tooltip")).toBeVisible();
    await refreshTooltip(page);
    expect(await readCycleTooltip(page)).toEqual({
      title: "Umbra (Year 1)",
      titleClass: "cycle-title with-effects",
      sections: [
        {
          title: "Cycle Effects:",
          rows: [
            { name: "Hydraulic Fracturer - Oil conversion:", mod: "-25%" },
            { name: "Planet Cracker - Uranium conversion:", mod: "-10%" },
            { name: "HR Harvester - Energy production:", mod: "+50%" },
          ],
        },
        {
          title: "Cycle Festival Effects:",
          rows: [
            { name: "Coal:", mod: "+50%" },
            { name: "Iron:", mod: "+50%" },
            { name: "Titanium:", mod: "+50%" },
            { name: "Gold:", mod: "+50%" },
          ],
        },
      ],
    });
  });

  test("observe slot reserves its space on a fresh game", async ({ page }) => {
    await expect(observeBtn(page)).toHaveCount(0);

    // The hollow #observeButton placeholder is always mounted so the
    // button's appearance does not shift the layout below it.
    const slot = page.locator("#observeButton");
    await expect(slot).toHaveCount(1);
    await expect(slot).toBeVisible();
    const box = await slot.boundingBox();
    expect(box.height).toBe(30);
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

    const headerYBefore = (
      await page.locator(".right-tab-header").boundingBox()
    ).y;

    await expect(observeBtn(page)).toBeVisible();
    await expect(observeBtn(page)).toHaveValue("Observe the sky");

    // The button appears inside the pre-reserved slot: nothing below shifts.
    const headerYAfter = (await page.locator(".right-tab-header").boundingBox())
      .y;
    expect(headerYAfter).toBe(headerYBefore);

    await page.evaluate(() => {
      game.rand = game.calendar.randOrig;
      delete game.calendar.randOrig;
    });

    await observeBtn(page).click();
    await expect(observeBtn(page)).toHaveCount(0);
  });
});
