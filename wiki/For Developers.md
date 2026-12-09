---
tags:
  - meta
  - developer
---

# For Developers

Technical notes about how the game is built. These are not player-facing. They document internal names, jargon, and quirks that are baked in and kept for compatibility, so future work doesn't "fix" them by accident.

This wiki lives under `wiki/` at the repository root and is source controlled with the code.

## Engine overview

- Gameplay managers are ES2015 classes registered on their dotted classic paths via `registerClass` (`src/shims.ts`); dojo is no longer loaded. Modernized code lives in `src/`: React 18 components in `src/components/<feature>/`, tab controllers in `src/tabs/*Tab.ts`, `TabManager` and `FulfillmentManager` in `src/managers/`, and tech/policy/building text plus tech/policy prices in `src/data/*-data.ts`. They load as one import graph from `src/main.ts`, which `index.html` imports after the config and locale steps.
- The game runs a ~200ms tick. `game.update()` → `updateModel()` → `resPool.update()`. Derived state is recomputed every tick via the effect system, so directly assigning a derived field (`res.maxValue`, `res.value`) gets clobbered. (The effect cache `globalEffectsCached` is rebuilt at the end of every `updateModel()` pass; the village job-production table is the one on a slower timer.)

## Calendar / tick breakdown

| Constant                  | Value                           | Where          |
| ------------------------- | ------------------------------- | -------------- |
| `game.ticksPerSecond`     | 5 (one tick ≈ 200ms wall clock) | game.js        |
| `calendar.ticksPerDay`    | 10                              | js/calendar.js |
| `calendar.daysPerSeason`  | 100                             | js/calendar.js |
| `calendar.seasonsPerYear` | 4 (`seasons.length`)            | js/calendar.js |
| `calendar.yearsPerCycle`  | 5                               | js/calendar.js |

So: 1 tick = 0.1 day; 1 day = 10 ticks = 2s wall clock; 1 season = 1000 ticks; 1 year = 4000 ticks. With time acceleration (ratio 0.5) a day advances 0.15 per tick instead of 0.1.

What one tick runs, in order:

- `game.tick()` (game.js): scheduled events + undo TTL even when paused; if paused → `ui.update()` only, done.
- `game.update()`: autosave countdown (`ticksBeforeSave`), `timer.beforeUpdate`, `updateModel()` (runs twice per accelerated tick on even ticks), `time.update()`, `ui.update()`, `timer.afterUpdate`.
- `updateModel()`: `resPool.update()` (recomputes every cap and clamps values), then the per-manager `update()` pass.
- `calendar.tick()` (js/calendar.js#tick): advances `day` by `(1 + accelerationRatio) / ticksPerDay`, adjusts flux; `onNewDay` fires only when `Math.floor(day)` changes — i.e. once every 10 ticks, not every tick. Season rolls at `day >= daysPerSeason` (with the temporal-paradox chance resetting the date), year rolls after the last season, then `calendar.update()`.

Test corollaries: a single forced `game.tick()` inside `page.evaluate` runs the whole chain synchronously, settling caps and UI visibility — prefer it over wall-clock waits whenever a test needs "settled" state, since a wait only guarantees "some ticks happened", never which parts. `game.updateCaches()` runs at the end of every model pass, so one tick settles effects; `unlock`/`upgrade` call it directly too, for changes made outside the loop. What still lags is the village job-production table (`village.getResProduction()`), refreshed by a `timer` event with frequency 10 (game.js:2606-2611). `updateModel()` ends with `timer.update()` (game.js:4773), so a forced tick advances that timer like any other, but only every 10th model pass refreshes the table. The calendar's day only advances in the non-paused branch: paused ticks still refresh the UI but don't advance time.

## The effect system

- `game.getEffect(name)` reads `globalEffectsCached`, a flat sum of the `updateEffectCached()` output of the nine managers wired into `game.updateCaches()` (`game.js`: workshop, religion, bld, challenges, prestige, space, time, village, science). It is rebuilt at the end of every `updateModel()` pass, and also on demand after discrete changes: `unlock`/`upgrade`, save load, the offline fast-forward paths (`calendar.fastForward`, time's temporal-flux catch-up), and religion/science handlers that call `game.updateCaches()` directly. In that pass the rebuild must run **before** `timer.update()`: `achievements.js:534` reads `totalEffectsCached`, a field that only exists once `updateMetaEffectCached()` has run.
- Managers register metadata via `TabManager.registerMeta(type, meta, provider)` with a provider per type: `"research"` (× `researched`), `"stackable"` (× `on`), or a custom provider (buildings, challenges pass their own).
- **[[LDR]]** (Limited Diminishing Returns): `game.getLimitedDR(effect, limit)`. First 75% of `limit` passes through; the rest is compressed asymptotically toward `limit`. Used wherever stacking would otherwise be unbounded.
- **[[UDR]]** (Unlimited Diminishing Returns): `getUnlimitedDR(value, stripe)` / `getInverseUnlimitedDR(value, stripe)`. A different, non-approach-asymptote compression (used for karma).

## Resource model

- Resources live in `resourceData` (`js/resources.js`). Each has flags: `visible`, `craftable`, `transient` (ignores magneto/production bonuses), `persists` (carries over reset), `type` (`common`/`uncommon`/`rare`/`exotic`), and per-tick/year/day timing.
- `updateMaxValue` recomputes the max each tick from `getEffect(name + "Max")`, plus ratios and an optional `name + "MaxChallenge"` term. Sorrow is special-cased: `17 + blsLimit`.
- `addRes` clamps to the max unless `preventLimitCheck`. `void` is floored to an integer.
- **Pseudo-resources** (virtual, not in `resourceData`): `worship` (faith value), `epiphany` (faithRatio), `necrocornDeficit`.

## Built-in typos and naming quirks (kept for compatibility)

These are deliberate, persisted in saves / i18n keys, or referenced by mods. Do not "fix" them.

| Internal                                                               | Display / note                                                                                           |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| resource `manpower`                                                    | displayed as **catpower**                                                                                |
| `compedium`                                                            | displayed as **compendium**                                                                              |
| `concrate`                                                             | displayed as **concrete**                                                                                |
| `engeneering` (perk id)                                                | displayed as **Enlightenment**                                                                           |
| `spiderRelations*` policies/effects                                    | "Spider" (spider), i18n keys match                                                                       |
| `sattelite` (space building id)                                        | displayed as **Satellite**                                                                               |
| `ressourceRetrieval`                                                   | Resource Retrieval                                                                                       |
| `strenghtenBuild`                                                      | Concrete Pillars                                                                                         |
| `distorsion`                                                           | Distortion                                                                                               |
| `neuralNetworks`                                                       | Neural Networks                                                                                          |
| `augumentation`                                                        | Augmentations                                                                                            |
| `i18n` prefix `challendge.*`                                           | the "challenge" strings are keyed under the misspelled prefix                                            |
| `religion.adoreBtn` / `praiseBtn`                                      | Adore the galaxy / Praise the sun!                                                                       |
| `apocripha` (religion upgrade id, i18n keys `religion.ru.apocripha.*`) | displayed as **Apocrypha**; other identifiers spell it correctly (`getApocryphaBonus`, `gift.apocrypha`) |
| `unobtainium`                                                          | unobtainium (sic, kept)                                                                                  |
| `tMythril`                                                             | T-Mythril                                                                                                |
| `authocracy` (policy id)                                               | displayed as **Autocracy** (i18n keys `policy.autocracy.*`)                                              |
| `terraformingInsight` (policy id)                                      | displayed as **Space expansionism**                                                                      |
| `cryochamberExtraction` (policy id)                                    | displayed as **Immortalism**                                                                             |
| `theocracy` (policy id)                                                | displayed as **Order of the Stars**                                                                      |
| trait `engineer`                                                       | displayed as **Artisan** (the `engineer` job is **Engineer**)                                            |
| trait `wise`                                                           | displayed as **Philosopher**                                                                             |
| badge panel title                                                      | displayed as **Basges** (deliberate typo in `en.json`)                                                   |

## In-game vs internal naming

- **"jobs"**, not "positions" (the UI says jobs).
- Trade resource is **blackcoin**; the trade UI labels the buttons **bcoin** ("Buy bcoin", "Sell bcoin", "B-coin price").
- "Iron Will" is abbreviated **IW** in option/internal names (`IWSmelter`).
- "Redshift" is the internal name for the **Enable offline progression** option.

## RNG and math

- `irwinHallRandom(n)`: sum of `n` uniform [0,1) draws, used for resource yields (gives a lumpy distribution).
- `binominalRandomInteger(n, p)`: binomial rolls for drop chances.
- Karma is stored via `getUnlimitedDR`/`getInverseUnlimitedDR` round-trip, not a raw value.

## Diplomacy

- The manager id is `diplomacy` (file `js/diplomacy.js`), but its tab displays as **Trade**.
- `isValidTrade` gates every sells line (rendering and yield) on the sold resource being **unlocked**. Exceptions: `coal`, `uranium`, and everything the leviathans sell. Locked resources are skipped silently mid-trade — test setups must unlock the sold resources (e.g. `wood: 0`).
- `nonRandomTrades` is an anti-undo-exploit counter: the first `nonRandomTrades` trades fail deterministically, and trades flagged non-random are denied every non-guaranteed resource roll. It is consumed as trades resolve; `onNewDay` resets it to 0 unless `nonRandomResetDays` is positive, in which case only that counter decrements.
- An all-failed trade returns early from `tradeImpl`, before `registerUndoChange` — failed trades produce no undo event even though `tradeMultiple` has already paid the costs.
- Leviathan lifecycle: `unlockRandomRace` never returns them. They arrive only via `unlockElders()` (calendar events), which requires another unlocked race and a zero duration ("elders do not like being first"). While `duration` is 0, the next tick's `onNewDay` re-locks them, so a raw `race.unlocked = true` write does not survive a tick — test setups must set `duration` too.
- Undo refunds are clipped by storage caps: `addRes` clamps additions to `max(prevValue, maxValue)` (`js/resources.js`), and a fresh game has nonzero caps for some resources (manpower 100, gold 10). Trade and embassy undo refunds silently vanish unless the caps are pinned through the effect system (`overrideGameEffects`, the `maxValues` wiring in `test/e2e/diplomacy/helpers.js`). Pin every cap the test's arithmetic depends on, not just the ones being spent.

## Gotchas learned the hard way

- `sim.kittens` is an **array**, not a count. `getKittens()` returns `kittens.length`. Drive it via `sim.addKitten()`. Assigning `sim.kittens = N` corrupts it.
- `opts.hodl` defaults **true** in `js/settings.js`; `game.js` only has a save/load fallback setting it false.
- The `timePlayed` stat's `val` is a **display string**, not a number: its `calculate` returns `game.toDisplaySeconds(...)` ("3d 4h", `"0s"`, `"&infin;"`) and `update()` stores it verbatim each tick, despite the `Stat.val: number` ambient type (the two `/** @type {number} */` casts in `js/stats.js` park the mismatch). Side effect: `stat.val != 0` coerces the string to NaN, so `timePlayed` **self-unlocks on the first tick** regardless of `unlocked: false`. `WStatsTab.tsx`'s `typeof displayVal == "number"` branch and the string in save files under `statsCurrent.timePlayed` both exist because of this. Deliberately left as-is (2026-09): storing raw seconds and formatting at render would be the clean shape, but it's not worth the churn.
- A class named `Map` (or any ES class in a classic script) shadows the global `Map`/`Set` and breaks `lib/mitt.js`, which calls `new Map()`. Grep `new Map(` before choosing a class name.
- Do not `React.memo` components that read game-mutated props; objects mutate in place so memo misses updates.
- In unit tests, call the system under test `sut` or `target`. Use `it(...)`, not `test(...)`, in Jest.
- The `#tooltip` node is shared and its listeners attach exactly once.
- `BuildingManager.update()` reverts a building's `unlocked` flag every tick unless its `unlockable` flag is set — e2e setups must set both.
- `game.upgrade(list)` never sets `unlocked`. It only recalculates the listed metas' effects and refreshes the effect caches. `game.unlock(list)` is the one that sets flags: `unlocked` for most meta types, `unlockable` for buildings, `visible` for tabs. Example: the alicorn-sacrifice button's `applyAtGain` calls `upgrade({zigguratUpgrades: ["skyPalace", "unicornUtopia", "sunspire"]})`, so sacrificing refreshes those ziggurat upgrades' effects without revealing them. Test setups that need a meta visible must write `.unlocked = true` directly or go through `game.unlock`.
- `religion.transcend()` opens its confirmation dialog unconditionally, even when the no-confirm option is on. Adoration (`religion.resetFaith(bonusRatio, withConfirmation)`) respects `game.opts.noConfirm`. E2E around the Transcend button needs `expectConfirmDialog` regardless of options.
- A building's automation-toggle flag (`isAutomationEnabled`) lives on the building's metadata ("stage hack"), not the building instance; built units (`val`) control whether the link is enabled.
- Stackable buildings carry two counts: `val` (built) and `on` (running). Togglable buildings may legitimately diverge; non-togglable ones (hut, barn, catnip field, …) never do — the game's `incrementValue`/`decrementValue` always move both together. The button title's `(n)` shows `on` (see `BuildingStackableBtnController.getName`, src/components/BuildingStackableBtnController.tsx:69), while prices, the storage-limited flag and `almostLimited` key off `val`. E2E setups that seed `val` directly must set `on` to match for non-togglable buildings, or they model an unreachable state (the amounts themselves are still fine unless the test asserts the title).

## Modernization conventions

- Classes are ES2015 classes registered via `registerClass` on the dotted path; `super.method(...)` replaces the old `this.inherited(...)`.
- Per-instance mutable arrays/objects that were prototype-shared under declare live in the constructor.
- Coverage checks use `.agents/skills/kittens-game-knowledge/scripts/check-coverage.mjs` (`node check-coverage.mjs <srcfile> <startLine> <endLine>`, reading `coverage/coverage-final.json`).
