---
tags:
  - meta
---

# Undo

The log header in the right column has an **undo** link. It appears whenever the most recent action is one that can be taken back, and reverses that action.

## What it covers

- Building, upgrading, downgrading, and selling [[Bonfire]] buildings, and building and selling [[Space]] planet buildings.
- **Refine catnip** on the Bonfire tab.
- Crafting items in the [[Tabs/Workshop|Workshop]].
- Trading and building embassies in the [[Trade]] tab.
- [[Religion]] actions: buying [[Tabs/Religion/Order of the Sun|Order of the Sun]] and [[Tabs/Religion/Ziggurats|Ziggurat]] upgrades, praising the sun, adoring the galaxy, sacrificing [[Unicorns|unicorns]] and [[Alicorn|alicorns]], refining [[Tears|tears]] into [[Sorrow]], refining [[Time Crystal|time crystals]], and making [[Tabs/Religion/Pacts|pacts]] (the undo link reads "Unmake").
- Building [[Time]] tab upgrades in the **Chronoforge** and **Void Space** panels, and fixing [[Tabs/Time/Cryochambers|cryochambers]].

Space missions and [[Tabs/Religion/Cryptotheology|Cryptotheology]] upgrades can't be undone.

## How it works

The link shows a countdown, "undo (20s)", and disappears when the time runs out, when a new undoable action replaces it, or after it is used. Only the most recent action can be undone; repeating an action in one go (for example a [[Queue|batch build]]) counts as a single action.

Undoing reverses the action completely: purchases return what was paid, sales take the refund back and restore the building. Refunds respect storage limits: if a resource is at its [[Resources|maximum]], the undo restores only what fits under it.

## Trade limits

A trade can be undone only while you still hold everything the caravan brought back. Spending the goods first makes the undo fail with a "Cannot undo the trade because X is missing." message and nothing is reversed. A failed trade offers no undo at all.

## Related

- [[Trade]]: trades and embassies
- [[Queue]]: batch building
- [[Religion]]: religion actions
