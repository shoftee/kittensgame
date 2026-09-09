// E2E coverage for the index.html loading screen: the progress bar must
// actually move, monotonically, while modules load; the status line must
// show the localized messages; the container must hide once boot finishes.
const { test, expect } = require("@playwright/test");
const { interceptCoinGecko, waitForGame } = require("./helpers");

test.describe("index.html loading screen", () => {
  test("loading container hides and the game shows once boot finishes", async ({
    page,
  }) => {
    await interceptCoinGecko(page);

    await page.goto("/");
    await waitForGame(page);

    await expect(page.locator("#loadingContainer")).toBeHidden();
    await expect(page.locator("#game")).toBeVisible();
    // The bar node survives the hide (display-toggled, not removed).
    await expect(page.locator("#loadingProgressBar")).toHaveCount(1);
  });

  test("progress bar advances with each loaded module, never backwards", async ({
    page,
  }) => {
    await interceptCoinGecko(page);

    await page.addInitScript(() => {
      window.__progressSamples = [];
      document.addEventListener("DOMContentLoaded", () => {
        const bar = document.getElementById("loadingProgressBar");
        new MutationObserver(() => {
          window.__progressSamples.push(Number(bar.getAttribute("value")));
        }).observe(bar, { attributes: true, attributeFilter: ["value"] });
      });
    });

    await page.goto("/");
    await waitForGame(page);

    // The bar moves with every module load, in one direction. The actual
    // percentages are incidental (they depend on the module count) and are
    // not asserted.
    const samples = await page.evaluate(() => window.__progressSamples);
    expect(samples.length).toBeGreaterThan(1);
    for (let i = 1; i < samples.length; i++) {
      expect(samples[i]).toBeGreaterThan(samples[i - 1]);
    }
  });

  test("status line cycles the loading messages while modules load", async ({
    page,
  }) => {
    await interceptCoinGecko(page);

    await page.addInitScript(() => {
      window.__statusSamples = [];
      document.addEventListener("DOMContentLoaded", () => {
        const el = document.getElementById("loadingProgressInfo");
        new MutationObserver(() => {
          window.__statusSamples.push(el.textContent);
        }).observe(el, { childList: true, characterData: true, subtree: true });
      });
    });

    await page.goto("/");
    await waitForGame(page);

    // The placeholder text is replaced as soon as the first module loads.
    const samples = await page.evaluate(() => window.__statusSamples);
    expect(samples.length).toBeGreaterThan(0);
    expect(samples[0]).not.toBe("Setting up game engine...");

    // config and i18n load before the locale initializes, so the first
    // samples come from the placeholder "mew~" set...
    const mewCount = samples.filter((text) => text.includes("mew~")).length;
    expect(mewCount).toBeGreaterThanOrEqual(2);

    // ...and the localized set takes over for the remaining modules.
    const firstLocalized = samples.findIndex((text) => !text.includes("mew~"));
    expect(firstLocalized).toBeGreaterThan(0);
    // Once localized messages start, no mew~ sample appears again.
    for (let i = firstLocalized; i < samples.length; i++) {
      expect(samples[i]).not.toContain("mew~");
    }
  });

  test("version link is populated from version.json", async ({ page }) => {
    await interceptCoinGecko(page);

    await page.goto("/");
    await waitForGame(page);

    // versionLink = <version>.r<buildRevision> (channel suffix only on the
    // alpha/beta channels, which these URLs never contain).
    const versionText = await page.locator("#versionLink").textContent();
    expect(versionText).toMatch(/^\d+\.\d+\.\d+\.\d+\.r\d+$/);
  });
});
