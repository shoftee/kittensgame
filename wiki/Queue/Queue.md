---
tags:
  - queue
  - index
---

# Queue

The **Queue** lines things up to buy and buys them for you, one at a time, in the order you set, as soon as you can afford them.

## Opening it

The queue is a panel in the right column, opened with the **Queue** link (it shares that panel with the log). Its header reads **Queue length: X/Y**, where X is how many items are queued and Y is the [[Queue Cap|cap]]. On mobile, the queue is a tab instead.

## Adding items

The panel has two dropdowns and a button:

- The **first dropdown** picks a category: **Bonfire**, **Techs**, **Upgrades**, and so on. Only categories you have unlocked appear. See [[Queue Sources]].
- The **second dropdown** picks an item from that category: whatever is available right now (buildings you have unlocked, techs you have not researched, and so on).
- **Add to queue** puts the selected item at the end of the queue.

How much one click adds:

- **Plain click**: one.
- **Ctrl or Meta click**: one batch — the batch size from [[Settings|options]], 10 by default.
- **Shift click**: as many as fit under the cap.

Categories whose items are single purchases (techs, upgrades, policies, zebra upgrades, space missions) only ever queue one at a time.

The **Sort queue A➛Z** checkbox below the button sorts the second dropdown alphabetically, and is on by default. Turn it off to list items in game order.

## The list

Each entry shows the item's name and its count, even when the count is 1. Hovering the name shows that item's usual tooltip: description, price, and effects. Beside each entry:

- **[-]** removes one.
- **[x]** removes the whole entry, whatever its count.
- **[↓]** moves the entry down one place (not on the last entry).
- **[↑]** moves the entry up one place (not on the first entry).

Queueing an item that is already the last entry adds to that entry's count instead of starting a new one.

## What the queue buys

The queue works from the top down, and the rest of the list waits its turn. See [[How the Queue Works]].

## Related

- [[Queue Sources]]: the categories, what each holds, and what unlocks it.
- [[Queue Cap]]: how many items fit.
- [[How the Queue Works]]: the order of purchases.
- [[Undo]]: taking back a queued purchase.
