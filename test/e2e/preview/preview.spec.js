// E2E: read-only save preview mode (?saveId=<kgnet share token>).
//
// The KGNet endpoints are intercepted with page.route, so no backend needs to
// run: boot happens exactly as it does in production, only the network is
// canned. Asserts the rendered UI/DOM (banner, locked chrome, game state),
// never Preview internals.
const { test, expect } = require("@playwright/test");
const {
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
  waitForGame,
} = require("../helpers");

// A minimal valid save blob: raw JSON (Preview/_apply also accepts the
// LZ-compressed form, but the game's load() reads plain JSON fine). The
// empty metadata tables keep the managers' loadMetadata() from warning.
const SAVE_BLOB = JSON.stringify({
  resources: [{ name: "catnip", value: 1234.5 }],
  buildings: [],
  challenges: { challenges: [] },
  achievements: [],
  stats: { statsCurrent: [], totalResets: 0 },
  statsCurrent: [],
});

// i18n strings from res/i18n/en.json.
const BANNER_BADGE = "Save preview";
const BANNER_EXIT = "return to game \u2192";

const SHARE_ID = "abcDEF123-_shared456";

// Default canned KGNet response: the save blob wrapped in the {data, metadata}
// envelope that GET /preview/:shareId/save/ returns.
const DEFAULT_PREVIEW_RESPONSE = JSON.stringify({ data: SAVE_BLOB });

// Boot the game in preview mode with a canned cloud-save response.
async function loadPreview(
  page,
  { status = 200, body = DEFAULT_PREVIEW_RESPONSE } = {},
) {
  await page.route(
    (url) => url.pathname === `/preview/${SHARE_ID}/save/`,
    (route) => route.fulfill({ status, contentType: "application/json", body }),
  );
  await page.goto(`/?saveId=${SHARE_ID}`);
  await waitForGame(page);
}

test.describe("save preview mode", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);

    consoleErrors = observeErrors(page);
  });

  test("boots the shared save read-only with a labelled banner", async ({
    page,
  }) => {
    await loadPreview(page, {
      body: JSON.stringify({
        data: SAVE_BLOB,
        metadata: { label: "My Space Age", timestamp: 1730000000 },
      }),
    });

    // The banner is shown with the cloud label and an exit link.
    const banner = page.locator("#previewBanner");
    await expect(banner).toBeVisible();
    await expect(banner.locator(".preview-badge")).toHaveText(BANNER_BADGE);
    await expect(banner.locator(".preview-title")).toHaveText("My Space Age");
    await expect(banner.locator(".preview-exit")).toHaveText(BANNER_EXIT);

    // The game itself booted from the shared blob.
    const catnip = await page.evaluate(() => game.resPool.get("catnip").value);
    expect(catnip).toBeCloseTo(1234.5, 6);

    // The body carries the preview-mode class.
    await expect(page.locator("body.preview-mode")).toHaveCount(1);

    // The game runs read-only.
    expect(await page.evaluate(() => game.isReadOnly())).toBe(true);
  });

  test("banners with a guid tail when the save has no label", async ({
    page,
  }) => {
    await loadPreview(page, {
      body: JSON.stringify({ data: SAVE_BLOB }),
    });

    // Falls back to the last 4 characters of the share token.
    await expect(page.locator("#previewBanner .preview-title")).toHaveText(
      SHARE_ID.slice(-4),
    );
  });

  test("strips the save-mutating chrome links", async ({ page }) => {
    await loadPreview(page);

    // Save / Reset / Wipe / Options / DEV are removed from the top bar by
    // Preview._lockChrome; the Log link stays.
    for (const id of [
      "save-link",
      "reset-link",
      "wipe-link",
      "options-link",
      "devModeButton",
    ]) {
      await expect(page.locator(`#${id}`)).toHaveCount(0, { timeout: 10000 });
    }
    await expect(page.locator("#logLink")).toBeAttached();
  });

  test("detaches storage so the local save is untouched", async ({ page }) => {
    // Seed a local save, then enter preview mode.
    await page.goto("/");
    await page.evaluate((blob) => {
      localStorage.setItem("com.nuclearunicorn.kittengame.savedata", blob);
    }, SAVE_BLOB);

    await loadPreview(page);

    // The boot swapped LCstorage for a detached shim and _apply wrote the
    // previewed blob into it — the seeded local save is no longer visible.
    const isShim = await page.evaluate(() => !!window.LCstorage.getItem);
    expect(isShim).toBe(true);
    const stored = await page.evaluate(
      () =>
        window.LCstorage.getItem("com.nuclearunicorn.kittengame.savedata") ??
        null,
    );
    // _apply writes the *previewed* save into the shim, not the local one.
    expect(stored).not.toBeNull();
    expect(JSON.parse(stored)).toEqual(JSON.parse(SAVE_BLOB));
    // Autosave is disabled in read-only mode, so nothing writes back.
    expect(await page.evaluate(() => game.isReadOnly())).toBe(true);
  });

  test("shows the not-found error when the share token is unknown", async ({
    page,
  }) => {
    await loadPreview(page, { status: 404 });

    // The loading screen reports the failure instead of booting the game.
    await expect(page.locator("#loadingContainer")).toBeVisible();
    await expect(page.locator("#game")).toBeHidden();
    // The KGNet 404 and _fail's console.error are expected in this flow.
    const expected = [
      "Failed to load resource",
      "KGNet request failed",
      "preview: unable to load save",
    ];
    const realErrors = consoleErrors.filter(
      (e) => !e.includes("Warning:") && !expected.some((x) => e.includes(x)),
    );
    expect(realErrors).toEqual([]);
  });

  test.afterEach(async ({ page: _page }) => {
    // Note: the 404 test asserts its own (expected) error set and its page
    // never boots, so the standard gate would see the _fail console.error.
    if (
      test.info().status !== "skipped" &&
      !test.info().title.includes("not-found")
    ) {
      expectNoRealErrors(consoleErrors);
    }
  });
});
