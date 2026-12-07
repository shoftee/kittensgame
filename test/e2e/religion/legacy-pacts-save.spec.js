// E2E: a vanilla-era save whose pacts table still contains the legacy
// payDebt row must boot without console errors — the saveVersion migration
// strips the row before the pacts metadata load reaches the TabManager miss.
const { test } = require("../fixtures");
const { loadSavedGame } = require("../helpers");
const save2 = require("@/test/res/save2.js");

test("a vanilla save with the legacy payDebt pact row boots clean", async ({
  page,
}) => {
  await loadSavedGame(page, save2);
  await page.waitForTimeout(1200);
});
