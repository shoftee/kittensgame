---
tags:
  - tabs
---

# Trade

The **Trade** tab is where you exchange goods with alien races. It's a major source of rare and crafted materials.

## What the tab has

- **Race panels**: one per race you've met, showing what it buys and sells, your standing, and its embassy.
- **Send caravan**: spend catpower and gold (plus some of the race's buy resource) to trade once. Links on the button send more at once: **all** sends as many caravans as you can afford, and two more links send half and a fifth of that, labelled with the caravan count (**x**N), or **50%** and **20%** with the percentage option in [[Settings]]. The half link shows only when you can afford at least 50 caravans and the fifth link only at 25 or more, unless the option to always show non-applicable buttons is on.
- **Send explorers**: spend 1000 [[Catpower|catpower]] to search for the next race. A failed search refunds 950 catpower.

## How trading unlocks

The Trade tab opens when your **first emissary** arrives. A [[Tradepost]] (from the **Currency** tech) isn't what unlocks trading itself. Each Tradepost raises the amounts you receive from trades and lowers the demand for [[Furs|furs]], [[Ivory|ivory]], and [[Spice|spice]]; with the **Caravanserai** upgrade, Tradeposts also raise your standing with every race.

## How a trade works

- Each race **buys** one resource and **sells** a list of others.
- Sending a caravan costs **15 [[Gold]]** and **50 [[Catpower]]** (before any discounts), plus some of the race's buy resource. The buy-resource price scales with your **trade volume**.
- Every resource the race sells is rolled separately on each successful trade: each has its own chance to be included, and its amount is randomized. There is also a chance at something rare.

## The races

You meet them over time. Each race buys one resource and sells a list of others.

| Race                   | Buys        | Sells                                                          |
| ---------------------- | ----------- | -------------------------------------------------------------- |
| **Lizards** (friendly) | minerals    | wood, beam, scaffold, manuscript, furs                         |
| **Sharks**             | iron        | catnip, parchment, manuscript, compendium, oil, plastic        |
| **Griffins**           | wood        | iron, steel, gear, alloy, microchip                            |
| **Nagas**              | ivory       | minerals, slab, concrete, megalith, uranium, thorium           |
| **Zebras** (hostile)   | slab        | iron, plate, alloy, steel, starchart, coal, unobtainium        |
| **Spiders**            | scaffold    | coal, oil, plastic                                             |
| **Dragons**            | titanium    | uranium, thorium, temporal flux, antimatter                    |
| **Leviathans**         | unobtainium | starchart, time crystals, sorrow, relics, temporal flux, tears |

> [!tip] Unlocking races
> Races unlock through different means: time, building ships, high science, or researching techs. The **Send explorers** button actively searches for the next race (spending catpower, and hinting if you fail).
>
> Explorers check the races you haven't met in a fixed order, and a failed search points at the first race still missing:
>
> - **Nagas**: require 1,500 [[Culture]]. Otherwise: "Maybe you are not cultural enough."
> - **Zebras**: require at least 1 [[Ship]]. Otherwise: "Maybe you should try to reach other continents." Meeting them also unlocks the [[Tabs/Workshop|Caravanserai]] upgrade and their two [[Policies|relation policies]].
> - **Spiders**: require 100 [[Ship]]s and a science cap above 125,000 ([[Resources|maximum]]). Otherwise: "Maybe you are not scientific enough."
> - **Dragons**: require **Nuclear Fission** in [[Science]]. Otherwise: "Maybe you should be more technologically advanced."
> - With all of the above met: "Maybe there are no more civilizations left?"

## Embassies

Each race **that has embassies** lets you build one, costing [[Resources/Culture|culture]]. Each embassy level raises the chance that the race includes each of its goods in a trade, with diminishing returns, and raises the [[Spice|spice]] chance. Some goods are sold only once the race has enough embassies. Embassies don't change your standing, except with neutral races under the [[Lizard Relations Diplomats|Lizard Relations: Diplomats]] policy. They require the **Writing** tech. (The Leviathans have no embassy.)

| Race         | Base embassy cost |
| ------------ | ----------------- |
| **Lizards**  | 100 culture       |
| **Sharks**   | 100 culture       |
| **Griffins** | 1,000 culture     |
| **Nagas**    | 500 culture       |
| **Zebras**   | 25,000 culture    |
| **Spiders**  | 5,000 culture     |
| **Dragons**  | 7,500 culture     |

Every embassy for the same race costs 1.15 times the previous one. Some effects reduce embassy costs.

## Standing

- Your **standing** with a race affects trades. Good standing can turn some trades into bonus trades (bigger hauls). Bad standing causes trades to fail.
- Races start with different attitudes, friendly to hostile.
- Policies and perks improve relations, e.g. **Outer Space Treaty**.

## Pinning

Every race panel has a **pin** toggle, shown as `[v]` when the race is pinned and `[ ]` when it is not. For races with embassies the toggle is on the embassy button and works once the race has at least one embassy; for the Leviathans it is on the auto-pin button.

A pinned race gets a **quick trade button** in the left column, between the resource and craft lists. The button shows what the race buys and sells; clicking it sends the maximum number of caravans to that race at once.

## Auto-pin

The Leviathans are not always around: they arrive for a limited visit and leave when it ends. They are also called **elders**: their arrival and departure show in the log as "Elder gods have arrived" and "Elder gods have departed", and the **Feed elders** button offers them a sacrifice, which increases trade amounts and makes their future visits longer.

Feeding costs **[[Necrocorn]]s**. A click feeds one; a **shift-click** feeds up to 10,000 at once, and a **ctrl-click** feeds the batch size set in the [[Settings|options]]. Elder energy is capped at 5 plus 5 per **Marker** [[Tabs/Religion/Ziggurats|ziggurat]] upgrade, and the [[Necrocracy]] policy raises the cap by 5%. The panel shows the cap as "Energy: x / cap"; necrocorns spent past the cap are consumed anyway.

The Leviathans panel has a **Turn on auto-pin** / **Turn off auto-pin** toggle. While auto-pin is on, leviathans are pinned as soon as they arrive, so their quick trade button is available for the whole visit.

Leviathans are unpinned when they leave, even if you pinned them yourself. Auto-pin applies from the next visit on: turning it on while they are present does not pin them until they return.

## Rare drops

Trading is a source of rare resources:

- **Spice**: a chance per trade.
- **Blueprints**: a chance, higher with certain embassies and policies.
- **Titanium** (from zebras): scales with your ship count.
- **Leviathans** sell exotic goods: **time crystals**, **sorrow**, **relics**, **tears**.

## Related

- [[Catpower]]: the cost of caravans
- [[Resources/Culture]]: embassy costs
- [[Undo]]: taking a trade or an embassy build back
- [[Tabs/Workshop]]: rare trade goods feed exotic crafting
- [[Space]]: ships unlock races
- [[Tradepost]]: trade amounts and lower demand
- [[Blackcoin]]: traded with the Leviathans
