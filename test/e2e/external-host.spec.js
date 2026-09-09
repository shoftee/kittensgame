// E2E coverage for behavior that depends on the page NOT being on a
// localhost/127.0.0.1/192.168.* host — anything the boot gates behind
// isLocalhost belongs here as that list grows. The remotePage fixture boots
// Chromium with a host-resolver rule so the page believes it is
// kittensgame.local while the resolver maps it back to the IPv6 loopback
// Vite listens on — Vite serves the page, the page sees an external host.
const { test: baseTest, expect, chromium } = require("@playwright/test");
const {
  interceptCoinGecko,
  waitForGame,
  collectModuleUrls,
} = require("./helpers");

const test = baseTest.extend({
  remotePage: async ({ playwright: _ }, use) => {
    const browser = await chromium.launch({
      args: ["--host-resolver-rules=MAP kittensgame.local [::1]"],
    });
    await use(await browser.newPage());
    await browser.close();
  },
});

test.describe("external host", () => {
  test("keeps plain build revisions with no cache-busting timestamp suffix", async ({
    remotePage,
  }) => {
    const page = remotePage;
    await interceptCoinGecko(page);
    // An external host passes the isLocalhost gate, so the GA script fires a
    // real request — block it like any other external call.
    await page.route("https://www.googletagmanager.com/**", (route) =>
      route.abort(),
    );

    const moduleUrls = collectModuleUrls(page);

    await page.goto("http://kittensgame.local:5173/");
    await waitForGame(page);

    // Without invalidateCache every module URL is rev_=buildRevision only:
    // no Date.now() suffix anywhere.
    expect(moduleUrls.length).toBeGreaterThan(0);
    for (const url of moduleUrls) {
      expect(new URL(url).search).toMatch(/^\?rev_=\d+$/);
    }
    expect(await page.evaluate(() => window.invalidateCache)).toBe(false);
  });
});
