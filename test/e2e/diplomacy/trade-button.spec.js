// E2E: the diplomacy trade button.
const { test, expect } = require("@playwright/test");
const { expectApprox } = require("../helpers");
const {
  setupDiplomacyTest,
  openTradeTab,
  waitForTradeRaceElement,
  unlockRace,
  expectNoRealErrors,
  tradeBtn,
} = require("./helpers");

const LIZARD_RESOURCES = {
  gold: 10000,
  manpower: 10000,
  minerals: 10000,
};

const LIZARD_RESOURCES_MAX = {
  resources: { ...LIZARD_RESOURCES, minerals: 100000, wood: 0 },
};

test.describe("Diplomacy trade button e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupDiplomacyTest(page);
  });

  async function openTradeForLizards(page, options) {
    await unlockRace(page, "lizards", { embassyLevel: 5, ...options });
    await openTradeTab(page);
    await waitForTradeRaceElement(page, ".trade");
    return tradeBtn(page);
  }

  test("clicking 'all' link trades the maximum amount", async ({ page }) => {
    const btn = await openTradeForLizards(page, LIZARD_RESOURCES_MAX);
    const links = btn.locator("a");
    const woodBefore = await page.evaluate(() => {
      const wood = game.resPool.get("wood");
      return { value: wood.value, maxValue: wood.maxValue };
    });
    await links.nth(0).click();
    await page.waitForTimeout(200);
    const woodAfter = await page.evaluate(() => game.resPool.get("wood").value);
    expect(woodAfter).toBeGreaterThan(woodBefore.value);
  });

  test("clicking 'half' link trades half the maximum", async ({ page }) => {
    const btn = await openTradeForLizards(page, LIZARD_RESOURCES_MAX);
    const links = btn.locator("a");
    const woodBefore = await page.evaluate(() => {
      const wood = game.resPool.get("wood");
      return { value: wood.value, maxValue: wood.maxValue };
    });
    await links.nth(1).click();
    await page.waitForTimeout(200);
    const woodAfter = await page.evaluate(() => game.resPool.get("wood").value);
    expect(woodAfter).toBeGreaterThan(woodBefore.value);
  });

  test("clicking 'fifth' link trades a fifth of the maximum", async ({
    page,
  }) => {
    const btn = await openTradeForLizards(page, LIZARD_RESOURCES_MAX);
    const links = btn.locator("a");
    const woodBefore = await page.evaluate(() => {
      const wood = game.resPool.get("wood");
      return { value: wood.value, maxValue: wood.maxValue };
    });
    await links.nth(2).click();
    await page.waitForTimeout(200);
    const woodAfter = await page.evaluate(() => game.resPool.get("wood").value);
    expect(woodAfter).toBeGreaterThan(woodBefore.value);
  });

  test.describe("trade button amount links", () => {
    async function openTradeLinks(page) {
      const btn = await openTradeForLizards(page, LIZARD_RESOURCES_MAX);
      return btn.locator("a");
    }

    test("three amount links render", async ({ page }) => {
      const links = await openTradeLinks(page);
      await expect(links).toHaveCount(3);
    });

    test("first link is 'all' with x100 title and 'all' text", async ({
      page,
    }) => {
      const allLink = (await openTradeLinks(page)).nth(0);
      await expect(allLink).toContainText("all");
      await expect(allLink).toHaveAttribute("title", "x100");
    });

    test("second link is 'half' with x50 text and 50% title", async ({
      page,
    }) => {
      const halfLink = (await openTradeLinks(page)).nth(1);
      await expect(halfLink).toContainText("x50");
      await expect(halfLink).toHaveAttribute("title", "50%");
    });

    test("third link is 'fifth' with x20 text and 20% title", async ({
      page,
    }) => {
      const fifthLink = (await openTradeLinks(page)).nth(2);
      await expect(fifthLink).toContainText("x20");
      await expect(fifthLink).toHaveAttribute("title", "20%");
    });

    test("amounts are in descending order (all > half > fifth)", async ({
      page,
    }) => {
      const links = await openTradeLinks(page);
      await expect(links.nth(0)).toHaveAttribute("title", "x100");
      await expect(links.nth(1)).toContainText("x50");
      await expect(links.nth(1)).toHaveAttribute("title", "50%");
      await expect(links.nth(2)).toContainText("x20");
      await expect(links.nth(2)).toHaveAttribute("title", "20%");
    });
  });

  for (const { link, index, trades, expected } of [
    { link: "all", index: 0, trades: 100, expected: 50000 },
    { link: "half", index: 1, trades: 50, expected: 25000 },
    { link: "fifth", index: 2, trades: 20, expected: 10000 },
  ]) {
    test(`'${link}' link trades ${trades} caravans (~${expected} wood)`, async ({
      page,
    }) => {
      await openTradeForLizards(page, {
        ...LIZARD_RESOURCES_MAX,
        maxValues: { wood: 100000 },
      });

      const wood = await page.evaluate((linkIndex) => {
        const links = document.querySelectorAll(".trade-race .right .trade a");
        const wood = game.resPool.get("wood");
        wood.value = 0;
        game.resPool.get("gold").value = 10000;
        game.resPool.get("manpower").value = 10000;
        game.resPool.get("minerals").value = 100000;
        game.diplomacyTab.update();
        links[linkIndex].click();
        return wood.value;
      }, index);

      expectApprox(wood, expected, 0.1);
    });
  }

  test.describe("trade button tooltip pricing", () => {
    async function openTradeButton(page, options) {
      return openTradeForLizards(page, {
        embassyLevel: 5,
        resources: { gold: 10000, manpower: 10000, minerals: 500 },
        maxValues: {
          wood: 100000,
          minerals: 100000,
          gold: 10000,
          manpower: 10000,
        },
        ...options,
      });
    }

    test("marks an unaffordable cost with noRes and value/price", async ({
      page,
    }) => {
      const btn = await openTradeButton(page);
      await btn.hover();
      await expect(page.locator("#tooltip")).toBeVisible();

      const mineralsLine = page
        .locator("#tooltip .price-block")
        .filter({ has: page.locator("span", { hasText: "minerals" }) });
      await expect(mineralsLine.locator(".noRes")).toHaveText("500 / 1000");
    });

    test("marks an over-cap cost with the limit-issue star", async ({
      page,
    }) => {
      const btn = await openTradeButton(page, {
        resources: { gold: 10000, manpower: 10000, minerals: 500 },
        maxValues: {
          wood: 100000,
          minerals: 300,
          gold: 10000,
          manpower: 10000,
        },
      });
      await btn.hover();
      await expect(page.locator("#tooltip")).toBeVisible();

      const mineralsLine = page
        .locator("#tooltip .price-block")
        .filter({ has: page.locator("span", { hasText: "minerals" }) });
      await expect(mineralsLine.locator(".noRes")).toHaveText("500 / 1000*");
    });

    test("leaves an affordable cost without the noRes class", async ({
      page,
    }) => {
      const btn = await openTradeButton(page, {
        resources: { gold: 10000, manpower: 10000, minerals: 100000 },
      });
      await btn.hover();
      await expect(page.locator("#tooltip")).toBeVisible();

      const mineralsLine = page
        .locator("#tooltip .price-block")
        .filter({ has: page.locator("span", { hasText: "minerals" }) });
      await expect(mineralsLine.locator(".noRes")).toHaveCount(0);
      await expect(mineralsLine.locator("span").nth(1)).toHaveText("1000");
    });
  });

  test.describe("usePercentageConsumptionValues", () => {
    test("swaps half/fifth link labels and titles to percentages", async ({
      page,
    }) => {
      const btn = await openTradeForLizards(page, {
        ...LIZARD_RESOURCES_MAX,
        maxValues: { wood: 100000 },
      });
      const links = btn.locator("a");

      await expect(links.nth(1)).toContainText("x50");
      await expect(links.nth(2)).toContainText("x20");

      await page.evaluate(() => {
        game.opts.usePercentageConsumptionValues = true;
        game.render();
      });

      await expect(links.nth(1)).toContainText("50%");
      await expect(links.nth(1)).toHaveAttribute("title", "x50");
      await expect(links.nth(2)).toContainText("20%");
      await expect(links.nth(2)).toHaveAttribute("title", "x20");
    });
  });

  test.describe("hasResourceHover", () => {
    test("hovering highlights the cost resources, mouseout unhighlights", async ({
      page,
    }) => {
      const btn = await openTradeForLizards(page, LIZARD_RESOURCES_MAX);

      await btn.hover();
      for (const name of ["gold", "manpower", "minerals"]) {
        await expect(page.locator(`.res-row.resource_${name}`)).toHaveClass(
          /highlited/,
        );
      }

      await page.mouse.move(1, 1);
      for (const name of ["gold", "manpower", "minerals"]) {
        await expect(page.locator(`.res-row.resource_${name}`)).not.toHaveClass(
          /highlited/,
        );
      }
    });
  });

  test.describe("disabled state", () => {
    test("trade button is disabled when nothing is affordable", async ({
      page,
    }) => {
      const btn = await openTradeForLizards(page, {
        resources: { gold: 0, manpower: 0, minerals: 0 },
      });
      await expect(btn).toHaveClass(/disabled/);
    });

    test("trade button is not disabled when affordable", async ({ page }) => {
      const btn = await openTradeForLizards(page, LIZARD_RESOURCES_MAX);
      await expect(btn).not.toHaveClass(/disabled/);
    });
  });

  test.describe("showNonApplicableButtons", () => {
    const POOR = { gold: 100, manpower: 500, minerals: 6000 };

    test("hides the half and fifth links when unaffordable by default", async ({
      page,
    }) => {
      const links = (
        await openTradeForLizards(page, { resources: POOR })
      ).locator("a");
      await expect(links.nth(0)).toBeVisible();
      await expect(links.nth(1)).toBeHidden();
      await expect(links.nth(2)).toBeHidden();
    });

    test("showNonApplicableButtons reveals the half and fifth links", async ({
      page,
    }) => {
      const links = (
        await openTradeForLizards(page, { resources: POOR })
      ).locator("a");
      await page.evaluate(() => {
        game.opts.showNonApplicableButtons = true;
        game.diplomacyTab.update();
      });
      await expect(links.nth(0)).toBeVisible();
      await expect(links.nth(1)).toBeVisible();
      await expect(links.nth(2)).toBeVisible();
    });

    test("turning the option off hides them again", async ({ page }) => {
      const links = (
        await openTradeForLizards(page, { resources: POOR })
      ).locator("a");
      await page.evaluate(() => {
        game.opts.showNonApplicableButtons = true;
        game.diplomacyTab.update();
      });
      await expect(links.nth(1)).toBeVisible();

      await page.evaluate(() => {
        game.opts.showNonApplicableButtons = false;
        game.diplomacyTab.update();
      });
      await expect(links.nth(1)).toBeHidden();
    });
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
