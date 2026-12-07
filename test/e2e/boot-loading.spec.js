// E2E coverage for the index.html loading screen: the progress bar must
// actually move, monotonically, while modules load; the status line must
// show the localized messages; the container must hide once boot finishes.
const { test, expect } = require("@playwright/test");
const {
  interceptCoinGecko,
  waitForGame,
  collectModuleUrls,
} = require("./helpers");

// Boot the game to completion and return the /res/ stylesheet URLs in
// document order.
async function bootAndListStylesheets(page) {
  await interceptCoinGecko(page);
  await page.goto("/");
  await waitForGame(page);
  return page.evaluate(() =>
    Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
      .map((l) => l.href)
      .filter((href) => href.includes("/res/")),
  );
}

// Record a loading-screen node's samples while the page boots. Pass an
// attribute name to sample it (parsed as a number), or null to sample the
// node's text content.
function observeLoadingNode(page, id, attribute) {
  return page.addInitScript(
    ({ id, attribute }) => {
      window.__samples = [];
      document.addEventListener("DOMContentLoaded", () => {
        const el = document.getElementById(id);
        const record = () => {
          window.__samples.push(
            attribute === null
              ? el.textContent
              : Number(el.getAttribute(attribute)),
          );
        };
        new MutationObserver(record).observe(el, {
          attributes: true,
          attributeFilter: attribute ? [attribute] : undefined,
          childList: true,
          characterData: true,
          subtree: true,
        });
      });
    },
    { id, attribute },
  );
}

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
    await observeLoadingNode(page, "loadingProgressBar", "value");

    await interceptCoinGecko(page);
    await page.goto("/");
    await waitForGame(page);

    // The bar moves with every module load, in one direction. The actual
    // percentages are incidental (they depend on the module count) and are
    // not asserted.
    const samples = await page.evaluate(() => window.__samples);
    expect(samples.length).toBeGreaterThan(1);
    for (let i = 1; i < samples.length; i++) {
      expect(samples[i]).toBeGreaterThan(samples[i - 1]);
    }
  });

  test("status line cycles the loading messages while modules load", async ({
    page,
  }) => {
    await observeLoadingNode(page, "loadingProgressInfo", null);

    await interceptCoinGecko(page);
    await page.goto("/");
    await waitForGame(page);

    // The placeholder text is replaced as soon as the first module loads.
    const samples = await page.evaluate(() => window.__samples);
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

  test("default theme styles the page and its stylesheet loads first", async ({
    page,
  }) => {
    const bootSheets = await bootAndListStylesheets(page);

    // default.css is the first boot stylesheet; the scheme pre-warm loads
    // every theme_*.css later, after config resolves.
    expect(bootSheets[0]).toContain("/res/default.css");

    // After the save loads, the default scheme is applied canonically.
    expect(await page.evaluate(() => document.body.className)).toContain(
      "scheme_default",
    );

    // The page is styled by default.css: body resolves the :root variables.
    const colors = await page.evaluate(() => {
      const style = getComputedStyle(document.body);
      return {
        background: style.backgroundColor,
        color: style.color,
      };
    });
    expect(colors.background).toBe("rgb(255, 255, 255)");
    expect(colors.color).toBe("rgb(0, 0, 0)");
  });

  test("saved theme loads its stylesheet and styles the page", async ({
    page,
  }) => {
    // Save the dark theme through the game's own mechanism: a save with
    // colorScheme is what survives the post-load updateOptions pass.
    await interceptCoinGecko(page);
    await page.goto("/");
    await waitForGame(page);
    await page.evaluate(() => {
      game.toggleScheme("dark");
      game.save();
    });

    const bootSheets = await (async () => {
      await page.reload();
      await waitForGame(page);
      return page.evaluate(() =>
        Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
          .map((l) => l.href)
          .filter((href) => href.includes("/res/")),
      );
    })();

    // The scheme class is on the body...
    await expect(page.locator("body.scheme_dark")).toHaveCount(1);

    // ...the theme stylesheet is present alongside default.css...
    expect(bootSheets[0]).toContain("/res/default.css");
    expect(
      bootSheets.filter((href) => href.includes("/res/theme_dark.css")).length,
    ).toBe(1);

    // ...and the dark theme's variables actually apply: its page background
    // is #201f1d, overriding default.css's white.
    const colors = await page.evaluate(() => {
      const style = getComputedStyle(document.body);
      return {
        background: style.backgroundColor,
        cssVariable: style.getPropertyValue("--page-background-color").trim(),
      };
    });
    expect(colors.background).toBe("rgb(32, 31, 29)");
    expect(colors.cssVariable).toBe("#201f1d");
  });

  test("the CSS steps gate the loading chain before any module loads", async ({
    page,
  }) => {
    await interceptCoinGecko(page);

    // Block default.css and the theme stylesheet: the chain must never
    // reach module loading, proving the CSS steps are awaited chain links.
    await page.route("/res/*.css*", (route) => route.abort());

    const failed = [];
    page.on("requestfailed", (req) => {
      const url = new URL(req.url());
      if (url.pathname.startsWith("/res/") && url.pathname.endsWith(".css")) {
        failed.push(req.url());
      }
    });

    await page.goto("/");
    // Modules load only after the stylesheet step resolves; with it blocked,
    // initGame never runs, so the #game container stays hidden and the
    // loading screen stays up.
    await page.waitForTimeout(3000);
    await expect(page.locator("#game")).toBeHidden();
    await expect(page.locator("#loadingContainer")).toBeVisible();
    expect(failed.length).toBeGreaterThan(0);
  });

  test("a failed module load surfaces the error on the loading screen", async ({
    page,
  }) => {
    await interceptCoinGecko(page);

    // Block i18n.js: the chain must stop there and report the failure
    // through the unified catch instead of hanging silently.
    await page.route("/i18n.js*", (route) => route.abort());

    await page.goto("/");
    await page.waitForTimeout(3000);
    await expect(page.locator("#game")).toBeHidden();
    await expect(page.locator("#loadingContainer")).toBeVisible();
    await expect(page.locator("#loadingProgressInfo")).toContainText(
      "Loading failed",
    );
  });

  test("localhost cache-busting appends the boot timestamp to every module rev", async ({
    page,
  }) => {
    await interceptCoinGecko(page);

    const moduleUrls = collectModuleUrls(page);

    await page.goto("/");
    await waitForGame(page);

    // Every module URL is rev_=buildRevision_<now>, where now is the page's
    // boot timestamp — one value shared by all modules of the load.
    expect(moduleUrls.length).toBeGreaterThan(0);
    const bootNow = await page.evaluate(() => window.now);
    const buildRevision = await page.evaluate(() => window.buildRevision);
    const expected = "?rev_=" + buildRevision + "_" + bootNow;
    for (const url of moduleUrls) {
      expect(new URL(url).search).toBe(expected);
    }
    expect(await page.evaluate(() => window.invalidateCache)).toBe(true);
  });
});
