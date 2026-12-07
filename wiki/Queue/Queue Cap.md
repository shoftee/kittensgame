---
tags:
  - queue
---

# Queue Cap

The **cap** is how many items can sit in the [[Queue]] at once. It is the second number of **Queue length: X/Y**, and the indicator turns red when the queue is full.

The cap counts single items, not entries: an entry holding five buildings uses five of it. It is shared by every category.

## The formula

The cap starts at **3**, gains a flat bonus from each source below, and the total is then multiplied by your percentage bonus and rounded down.

### Flat bonuses

| Source                                                             | Bonus |
| ------------------------------------------------------------------ | ----- |
| Base                                                               | +3    |
| Each active (switched on) [[AI Core]]                              | +1    |
| Each [[Hashrates\|hashrate level]] of the **Entanglement Station** | +1    |
| The **Construction** [[Science\|tech]]                             | +1    |
| **Factory Optimization** [[Tabs/Workshop\|workshop]] upgrade       | +1    |
| **Factory Robotics** workshop upgrade                              | +2    |
| **Space Engineers** workshop upgrade                               | +2    |
| **AI Engineers** workshop upgrade                                  | +3    |
| **Chronoengineers** workshop upgrade                               | +3    |
| **Golden Ratio** [[Prestige\|perk]]                                | +1    |
| **Divine Proportion** perk                                         | +2    |
| **Renaissance** perk                                               | +2    |

### Percentage bonus

The **Technocracy** [[Policies|policy]] multiplies the total by 1.2 (+20%) before it is rounded down.

## Reading it

A fresh game shows **Queue length: 0/3**. With an active AI Core and the Construction tech, it reads **0/5**. The cap follows what you hold: selling or switching off an AI Core or losing a hashrate level lowers it, and if that leaves more items queued than now fit, the queue keeps them and simply refuses more until it drains.

## Related

- [[Queue]]: adding and managing items.
- [[Queue Sources]]: the categories.
