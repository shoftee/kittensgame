# AGENTS.md

This file contains guidance for coding agents working in the Kittens Game codebase.
Follow it before reading other documents.
`README.md` is upstream's and its contribution policy does not apply to
this fork; follow the commands and conventions below.

## Project knowledge

**Always load the kittens-game-knowledge skill**.

**Load the backlog skill** whenever work items in `.backlog/` are mentioned
(adding, starting, completing, or reviewing them).

## What this project is

An incremental ("idle") game, "Kittens Game". The engine is classic pre-1.7
dojo-style JS (`dojo.declare`, dotted classic namespaces). A long-running
modernization effort is converting pieces to ES2015 classes and React 18
function components, and moving classic code into strict TypeScript.

This repository is a fork: `origin` is `shoftee/kittensgame`, where the
modernization happens on `master`. `upstream` is
`nuclear-unicorn/kittensgame`, the original game; nothing is pushed there.

## Code Style

- **Do not write any new comments**. Moving existing comments is allowed.
  There is no convention for adding comments in this project. This includes
  file headers, JSDoc comments, and other documenting comments. All of these
  are a violation of the code style and should not be treated as a reason
  to add new ones.
- **Keep commit messages short**: subject only where possible, and at most a
  paragraph where the reasoning would otherwise be lost.
- **One concern per commit.** Unrelated changes belong in separate commits.
- Focus on higher architectural patterns and how the original devs would
  actually write the changes based on the existing style and vibes of the code.
- Be brutally simple. Avoid superficial abstractions. Reuse existing mechanisms.

## Pull requests

- Work on a `feature/<topic>` branch cut from `master`; PRs target `master`
  on `origin` and are merged with a merge commit.
- Push, open or merge PRs only when asked. Never open PRs against
  `upstream`.
- PR descriptions: a short summary paragraph, then a `## Commits` list of
  the commit subjects.

## Setup / layout

- This repository uses `yarn` to run its scripts.
- Vendored third-party libs live in `lib/` (dojo, jQuery, mitt, lz-string…).
  Search these before adding a dependency — this repo deliberately pins almost
  everything in `lib/`.
- Source root files: `game.js`, `core.js`
- Classic gameplay modules: `js/*.js`
- Modernized code: `src/**/*.ts(x?)`.
- CSS: generic rules (layout, structure, anything not colour) go in
  `res/default.css`; per-theme colour overrides go in `res/theme_*.css`.
- Tests: `test/unit/` (Jest, mocked game state) and `test/integration/` (Jest,
  real GamePage boots), both keeping per-feature subfolders; `test/e2e/`
  (Playwright). Test imports may use the root `@/` alias (repo-root-relative).
- Game wiki: `wiki/` (Obsidian vault, committed). Follow
  `wiki/Wiki Conventions.md` when editing it.
- `.agents/` (skills) is **gitignored** — edits there are local-only and never
  committed; keep any lasting conventions in this file instead.

## Commands

See the `package.json` file for a list of available scripts.

Both test scripts pass arguments straight through — use them instead of
calling `npx jest`/`npx playwright` directly:
`yarn test test/<path>` and `yarn test:e2e <filter/-g/--repeat-each/...>`

`yarn test:e2e` caps the run at 5 failures, so an unreachable vite server
costs 5 timeouts instead of one per test. The cap is invisible in the
results: the summary reports the skipped remainder as "did not run", which is
the tell that a run was truncated. Pass `--max-failures=0` to lift it (a later
flag wins) — do so when the reported failures have differing signatures, since
truncation then hides the other failures.

Command output is piped through `tail` to bound how much is read. Always add
`2>&1`, so stderr (tsc, eslint, playwright) reaches the pipe. Sizes are
measured, not guessed:

- `yarn test:e2e ... 2>&1 | tail -20` — playwright's footer is bounded by the
  5-failure cap: a header plus one line per test for each of `failed`,
  `interrupted` and `did not run`, so ~15 lines at worst. The footer names
  every failure, so a truncated tail still says what broke.

**Never run the full e2e suite** (`yarn test:e2e` with no filter) unless the
user asks for it. Run the specs whose folders you changed instead —
`yarn test:e2e religion`, `yarn test:e2e village`, and so on.

**Run the full e2e suite in the background** whenever you are asked for it, never
in the foreground.

**Never use `yarn run build` as a verification gate.** It only regenerates
`build.version.json` and mutates tracked state.

## Test conventions

- If any test fails it must be fixed. Never dismiss it as 'unrelated' or
  'pre-existing'.
- Follow the `test/integration/core/game.test.js` format where possible. Aim
  for a single self-contained high-level test.
- In unit and integration tests, game UI is an implementation detail: never
  read UI state directly, rely only on the `game` scope
  (`game.resPool.get("catnip").value`).

Unit tests run against the **mock dojo** bootstrapped in `test/setup.js` inside a
`try/catch` in jsdom. Dotted classes are registered on global namespaces; resolve
them via `test/helpers/namespaces.js` (`classes`, `com`, `dojo`…) and stub dojo
DOM helpers via `test/helpers/dojo.js` (`stubDojoCreate`, `stubDojoClasses`,
`stubDojoPartial`, …). `test/helpers/dojo.js` has a `expectRegistered(path)`
asserting a class is registered under its dotted path.

Integration tests boot a real `GamePage` (via `sim.makeGame()` in
`test/helpers/sim.js` or `new GamePage()`) and drive real mechanics; they live
in `test/integration/` under the same per-feature subfolders as unit tests.

E2E tests (Playwright) live in `test/e2e/`. **Load the playwright skill**
whenever working on them.

## Fixing bugs

When fixing a bug, follow TDD: reproduce the failure with a test first, then
confirm the test fails, then fix the bug, then confirm the test passes.
