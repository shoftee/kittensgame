---
tags:
  - queue
---

# How the Queue Works

The [[Queue]] tries to buy the **first entry on the list**, over and over, until it succeeds. Everything below it waits its turn.

## The attempts

- The queue makes an attempt every 10 game ticks — about every two seconds.
- Only the first entry is attempted, so the queue buys at most one item per attempt, even if you could afford several.
- An entry with a count buys one copy per attempt, then stays in place for the next one.

## Dropped entries

An item that can no longer be bought at all — already researched, already bought, or blocked — is removed from the list without any message, so nothing shows up in the log. Only one copy goes per attempt, so an entry holding a count empties a copy at a time; once it is gone, the entry below it becomes the one being attempted.

## Highlighted entries

An entry is shown in red when the item needs more of a resource than your storage can hold, so you could never afford it. This follows the **Highlight buildings limited by storage space** option in [[Settings|options]].

## While you are away

With offline progression enabled in [[Settings|options]], the queue is worked through as the time you were away is caught up, in the same order and under the same rules.

## Saving and resetting

Queued items and the categories you have unlocked are part of your save. Resetting empties the queue and leaves only **Bonfire** to queue from; see [[Queue Sources]].

## Undo

A purchase made by the queue can be undone like any other, and only the most recent action can be undone. See [[Undo]].

## Related

- [[Queue]]: the panel and its controls.
- [[Queue Cap]]: how many items fit.
