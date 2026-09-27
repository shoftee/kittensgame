// E2E: the queue panel (WQueue) lets the player add and manage queue items.
const { test, expect } = require("./fixtures");
const { loadGame, unlockCatnip } = require("./helpers");
const { openTimeTab, upgradeButton } = require("./time/helpers");

// Open the right-hand Queue tab so the queue panel is visible and clickable.
async function openQueue(page) {
  await page.evaluate(() => {
    game.ui.loadQueue();
  });
}

// Unlock a building so it becomes a valid "buildings" queue option.
async function unlockField(page) {
  await page.evaluate(() => {
    const b = game.bld.get("field");
    b.unlocked = true;
    game.render();
  });
}

// Unlock the tech queue source and an available tech to queue from that type.
async function unlockTechSource(page) {
  await page.evaluate(() => {
    game.time.queue.unlockQueueSource("tech");
    const tech = game.science.get("agriculture");
    tech.unlocked = true;
    tech.researched = false;
    game.render();
  });
}

async function setupFixCryochamber(page, { fixResources = false } = {}) {
  await page.evaluate((stocked) => {
    game.isPaused = true;
    game.opts.paused = true;
    game.workshop.get("chronoforge").researched = true;

    const used = game.time.getVSU("usedCryochambers");
    used.val = 3;
    used.on = 3;
    used.unlocked = true;

    if (stocked) {
      game.resPool.get("temporalFlux").value = 1000000;
      game.resPool.get("timeCrystal").value = 100000;
      game.resPool.get("void").value = 100000;
    }

    game.time.queue.unlockQueueSource("voidSpace");
    game.render();
  }, fixResources);
}

async function addFixCryochamberToQueue(page) {
  await openQueue(page);
  await page
    .locator("#queueViewport .queue-container select")
    .first()
    .selectOption("voidSpace");
  await page
    .locator("#queueViewport .queue-container button", {
      hasText: "Add to queue",
    })
    .click();
}

async function queueState(page) {
  return page.evaluate(() => ({
    length: game.time.queue.queueLength(),
    items: game.time.queue.queueItems.map((i) => i && i.label).filter(Boolean),
  }));
}

async function tooltipPriceLines(page) {
  return page.locator("#tooltip .price-block").evaluateAll((blocks) =>
    blocks.map((block) => {
      const [name, value] = block.querySelectorAll("span");
      return [name.textContent.trim(), value.textContent.trim()];
    }),
  );
}

test("a fresh game has an empty queue", async ({ page }) => {
  await loadGame(page);
  await openQueue(page);

  // Nothing queued yet; the length indicator shows 0 against the cap of 3.
  await expect(
    page.locator("#queueViewport .queue-container .queue-label"),
  ).toHaveCount(0);

  // The type select offers the default buildings (Bonfire) source.
  const typeSelect = page
    .locator("#queueViewport .queue-container select")
    .nth(0);
  await expect(typeSelect.locator("option")).toHaveCount(1);
  await expect(typeSelect.locator("option:checked")).toHaveText("Bonfire");

  // No building is unlocked yet, so the item select only has the placeholder.
  const itemSelect = page
    .locator("#queueViewport .queue-container select")
    .nth(1);
  await expect(itemSelect.locator("option:checked")).toHaveText("-");

  await expect(
    page.locator("#queueViewport .queue-container span").filter({
      hasText: "Queue length: 0/3",
    }),
  ).toHaveCount(1);
});

test("queue panel renders its controls", async ({ page }) => {
  await loadGame(page);
  await openQueue(page);

  const container = page.locator("#queueViewport .queue-container");
  await expect(container).toBeVisible();
  await expect(container.locator("select")).toHaveCount(2);
  await expect(
    container.locator("button", { hasText: "Add to queue" }),
  ).toHaveCount(1);
  await expect(container.locator(".queue-label")).toHaveCount(0);
});

test("adding an item to the queue shows its label", async ({ page }) => {
  await loadGame(page);
  await openQueue(page);
  await unlockField(page);

  // Ensure a queue option is selected (item select defaults to index 0).
  await page.locator("#queueViewport .queue-container button").first().click();
  await page.waitForFunction(
    () => game.time.queue.queueItems.some((i) => i != null),
    null,
    {},
  );

  await expect(
    page.locator("#queueViewport .queue-container .queue-label"),
  ).toHaveCount(1);
  const state = await queueState(page);
  expect(state.length).toBe(1);
});

test("queue length indicator reflects the queued items", async ({ page }) => {
  await loadGame(page);
  await openQueue(page);
  await unlockField(page);

  await page.locator("#queueViewport .queue-container button").first().click();
  await page.waitForFunction(() => game.time.queue.queueLength() === 1, null);

  // One field queued against the fresh-game cap of 3.
  const indicator = page
    .locator("#queueViewport .queue-container span")
    .filter({ hasText: "Queue length: 1/3" });
  await expect(indicator).toHaveCount(1);
});

test("a queued item from the tech source shows its label", async ({ page }) => {
  await loadGame(page);
  await openQueue(page);
  await unlockTechSource(page);

  // Switch the type select to "tech".
  await page
    .locator("#queueViewport .queue-container select")
    .first()
    .selectOption("tech");

  await page.locator("#queueViewport .queue-container button").first().click();
  await page.waitForFunction(
    () =>
      game.time.queue.queueItems.some(
        (i) => i && i.type === "tech" && i.label === "Agriculture",
      ),
    null,
    {},
  );

  await expect(
    page.locator("#queueViewport .queue-container .queue-label"),
  ).toHaveCount(1);
});

test("hovering a queued field's label shows its tooltip", async ({ page }) => {
  test.setTimeout(60000);
  await loadGame(page);
  await openQueue(page);
  await unlockCatnip(page);
  await unlockField(page);

  await page.locator("#queueViewport .queue-container button").first().click();
  await page.waitForFunction(
    () => game.time.queue.queueItems.some((i) => i != null),
    null,
    {},
  );

  const label = page
    .locator("#queueViewport .queue-container .queue-label")
    .filter({ hasText: "Field" })
    .first();
  await expect(label).toBeVisible();
  await label.hover();
  await expect(page.locator("#tooltip")).toBeVisible();

  // The resolved building button's tooltip: description, the catnip price,
  // the effect line and the flavor. Catnip is unlocked here (as it always
  // is by the time fields can be queued), but the fresh game has no
  // kittens and no stored catnip, so the price renders unaffordable as
  // "0 / 10".
  const inner = page.locator("#tooltip .tooltip-inner");
  expect(await inner.locator(".desc").innerHTML()).toBe(
    "Plant some catnip to grow in the village. Fields have +50% production in Spring and -75% production in Winter",
  );
  expect(await tooltipPriceLines(page)).toEqual([["catnip", "0 / 10"]]);
  await expect(inner.locator(".effectName")).toHaveText(
    "Catnip production: 0.63/sec",
  );
  await expect(inner.locator(".flavor")).toHaveText(
    "'Nip as far as the eye can see.",
  );
});

test("a queued Fix Cryochamber shows the fix description and cost", async ({
  page,
}) => {
  test.setTimeout(60000);
  await loadGame(page);
  await setupFixCryochamber(page);
  await addFixCryochamberToQueue(page);

  const itemSelect = page
    .locator("#queueViewport .queue-container select")
    .nth(1);
  await expect(itemSelect.locator("option:checked")).toHaveText(
    "Fix Cryochamber",
  );

  const label = page
    .locator("#queueViewport .queue-container .queue-label")
    .filter({ hasText: "Fix Cryochamber" });
  await expect(label).toHaveCount(1);
  await label.hover();
  await expect(page.locator("#tooltip")).toBeVisible();

  const inner = page.locator("#tooltip .tooltip-inner");
  await expect(inner.locator(".desc")).toHaveText(
    "Tear the space-time continuum to get back a Cryochamber before it was used.",
  );
  expect(await tooltipPriceLines(page)).toEqual([
    ["temporal flux", "3000"],
    ["time crystal", "100"],
    ["void", "500"],
  ]);
});

test("queueing Fix Cryochamber spends the fix cost to restore a chamber", async ({
  page,
}) => {
  test.setTimeout(60000);
  await loadGame(page);
  await setupFixCryochamber(page, { fixResources: true });
  await openTimeTab(page);
  await addFixCryochamberToQueue(page);

  const label = page
    .locator("#queueViewport .queue-container .queue-label")
    .filter({ hasText: "Fix Cryochamber" });
  await expect(label).toHaveCount(1);

  const usedCryochamber = upgradeButton(page, "Void Space", "Used Cryochamber");

  await page.evaluate(() => game.time.updateQueue());

  await expect(label).toHaveCount(0);
  await expect(
    page
      .locator("#queueViewport .queue-container span")
      .filter({ hasText: "Queue length: 0/3" }),
  ).toHaveCount(1);
  await expect(usedCryochamber.locator(".btnTitle .amt")).toHaveText("(2)");
});
