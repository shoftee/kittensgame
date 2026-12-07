const { test, expect } = require("../fixtures");
const { loadGame } = require("../helpers");

const praise = (page) => page.locator("#fastPraiseContainer a");

async function openPraise(page) {
  await loadGame(page);
  await page.locator("#fastPraiseContainer").waitFor({ state: "attached" });
  await page.evaluate(() => {
    game.resPool.get("faith").value = 100;
    game.religion.faith = 5;
  });
}

test.describe("Left panel fast praise", () => {
  test("is hidden until faith has been worshipped", async ({ page }) => {
    await loadGame(page);
    await page.locator("#fastPraiseContainer").waitFor({ state: "attached" });

    await expect(praise(page)).toBeHidden();

    await page.evaluate(() => {
      game.religion.faith = 5;
    });
    await expect(praise(page)).toBeVisible();

    await page.evaluate(() => {
      game.religion.faith = 0;
    });
    await expect(praise(page)).toBeHidden();
  });

  test("converts the faith resource into worship", async ({ page }) => {
    await openPraise(page);

    const before = await page.evaluate(() => ({
      faith: game.religion.faith,
      res: game.resPool.get("faith").value,
    }));

    await praise(page).click();

    const after = await page.evaluate(() => ({
      faith: game.religion.faith,
      res: game.resPool.get("faith").value,
    }));

    expect(after.res).toBeLessThan(0.01);
    expect(after.faith).toBeGreaterThan(before.faith);
    expect(after.faith).toBeGreaterThan(before.res);
  });

  test("is not offered in read-only mode", async ({ page }) => {
    await openPraise(page);
    await expect(praise(page)).toBeVisible();

    await page.evaluate(() => {
      game.isReadOnly = () => true;
      game.render();
    });

    await expect(praise(page)).toBeHidden();
  });
});
