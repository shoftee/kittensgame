---
tags:
  - tabs
---

# Bonfire

The **Bonfire** tab is where you build buildings and gather catnip. It's the first tab, and it stays the main construction hub: buildings produce resources, raise your storage limits, and unlock jobs and tabs. Later tabs add their own buildings (see [[Space]]).

## The tab layout

The tab is organized into **building groups** shown as links across the top. Each group lists its buildings. The first five entries are filters that pull from every group:

- **All**, **Available**, **Enabled**, **Togglable**, and **Iron Will** (the last only appears in Iron Will play).
- The core **Gather catnip** and **Refine catnip** buttons appear at the top of these filter views.

## How building works

- Each building has a **price** in materials (catnip, wood, minerals, and so on). Click the button to build one copy; Ctrl or Cmd click builds a batch, and Shift click builds as many as you can afford.
- The button shows what you have versus what you need, and highlights the materials you're missing.
- Buildings cost **materials**, not catpower. Catpower is spent on actions like hunting and trading (see [[Catpower]]).

## Building groups

Select a building for its full page.

### Food Production

- [[Catnip Field]]
- [[Pasture]] (stage: [[Solar Farm]])
- [[Aqueduct]] (stage: [[Hydro Plant]])

### Population

- [[Hut]]
- [[Log House]]
- [[Mansion]]

### Science

- [[Library]] (stage: [[Data Center]])
- [[Academy]]
- [[Observatory]]
- [[Bio Lab]]

### Storage

- [[Barn]]
- [[Warehouse]] (stage: [[Spaceport]])
- [[Harbour]]
- [[Accelerator]] (once **Energy Rifts** is researched)

### Resources

- [[Mine]]
- [[Quarry]]
- [[Lumber Mill]]
- [[Oil Well]]
- [[Accelerator]]

### Industry

- [[Steamworks]]
- [[Magneto]]
- [[Smelter]]
- [[Calciner]]
- [[Factory]]
- [[Reactor]]

### Culture

- [[Amphitheatre]] (stage: [[Broadcast Tower]])
- [[Chapel]]
- [[Temple]]
- [[Ziggurat]]

### Other

- [[Buildings/Workshop|Workshop]]
- [[Tradepost]]
- [[Mint]]
- [[Unic. Pasture]]
- [[Brewery]]

### Mega Structures

- [[Ziggurat]]
- [[Chronosphere]]
- [[AI Core]]

### Zebras

- [[Zebra Outpost]]
- [[Zebra Workshop]]
- [[Zebra Forge]]
- [[Ivory Temple]]
- [[Stasis Pod]]

## Building controls

Each building button has controls depending on the building:

- **Toggleable** buildings show `+` / `-` (with `+25` / `+all` batches) to turn individual copies on or off. The count shows as `(running/built)`.
- **On/off** buildings (like [[Steamworks]]) have a single on/off switch.
- **Automation**: some buildings ([[Spaceport]], [[Calciner]], [[Steamworks]], [[Oil Well]], [[Factory]], [[Reactor]], [[Ivory Temple]]) get an automation toggle (**A** when on, **\*** when off) once the right upgrade is researched. What it does differs per building; see each building's page.
- **Sell**: buildings you own show a sell link that refunds part of the cost; Ctrl/Shift sell batches.
- **Undo**: buying and refining register an undo you can use from the log.

## Prices rise as you build

The more copies you own, the more the next one costs. Each building has a price-growth multiplier applied per copy owned (commonly 1.12 to 1.15).

## Unlock requirements

Many buildings start locked and are **invisible** until they unlock. A building appears when you:

- research a required [[Science|tech]],
- build a prerequisite, or
- stock a fraction of its price (most unlock once you hold about 15% to 30% of the cost).

Once a building is unlocked, its button shows the full price and highlights the materials you're missing. You can buy it once you can afford it.

## Energy

Some buildings **consume** energy (Factories, Data Centers). Power plants **produce** it (Solar Farm, Hydro Plant, Reactor). The top toolbar shows energy Production and Consumption in watts (**Wt**).

- If consumption exceeds production, the [[Magneto]] and [[Reactor]] production bonuses are scaled down by the ratio of production to consumption, down to a minimum.

## Pollution

**Pollution** is caused by industry ([[Mine|Mines]], [[Quarry|Quarries]], [[Smelter|Smelters]], [[Calciner|Calciners]], [[Steamworks]], [[Magneto|Magnetos]], [[Factory|Factories]], and [[Oil Well|Oil Wells]] with Pumpjack automation on) and is shown as **CO₂ in ppm** in the top toolbar once you research Ecology.

- High pollution lowers catnip production and kitten happiness and slows the arrival of new kittens. The toolbar icon's tooltip tells you whether pollution is rising, falling, or stable.
- [[Sustainability]], [[Conservation]], and **Carbon Sequestration** (on [[Factory|Factories]]) reduce it. [[Clear Cutting]] and [[Strip Mining]] increase it.
- You can hide the readout with the Disable pollution effects [[Settings|option]], but that only hides it; it does not stop pollution.

## Staged buildings

Some buildings have **stages**: a [[Pasture]] upgrades into a [[Solar Farm]], an [[Aqueduct]] into a [[Hydro Plant]], a [[Library]] into a [[Data Center]], a [[Warehouse]] into a [[Spaceport]], and an [[Amphitheatre]] into a [[Broadcast Tower]]. Once the next stage is unlocked, the building shows a `^` link to upgrade, and an upgraded building shows a `v` link to downgrade. Switching stage, after a confirmation, sells every copy of the current stage, so the new stage starts from zero. Each stage has its own page.

## Related

- [[Resources]]
- [[Kittens & Jobs]]
- [[Tabs/Workshop]]
- [[Science]]
- [[Space]]
