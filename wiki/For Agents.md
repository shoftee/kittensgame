---
tags:
  - meta
  - agent
---

# For Agents

Gameplay knowledge for coding agents working on Kittens Game. This page describes
the game itself — its concepts and mechanics — in the terms the UI uses. It
intentionally says nothing about the development environment, the code, or its
artifacts; see [[For Developers]] for that side, and [[Glossary]] for terms.

## What the game is

_Kittens Game_ is an incremental game about a village of kittens that gathers
[[Resources]], [[Bonfire|builds]], [[Science|researches]], and advances through
ages. Production runs on its own; active play (building, assigning
[[Kittens & Jobs|jobs]], [[Tabs/Workshop|crafting]], [[Trade|trading]], [[Prestige|prestige]])
moves things along faster. See [[Beginner's Guide]] and [[Home]] for the
player-facing tour.

## The tick

- The game world advances in ticks (several per second). Production, consumption,
  population growth, weather, and seasons all resolve per tick.
- Derived values — caps, rates, ratios, modifiers — are **recomputed from the
  effect system on every tick**. Anything that directly sets a derived value is
  overwritten almost immediately.
- The effect cache is rebuilt at the end of every tick, so what you own and have
  researched shows up in effects on the next tick. The village's job-production
  figures are the lagging ones: they refresh every few ticks.
- An effect can be **capped** by diminishing returns: [[LDR]] compresses
  unbounded stacking asymptotically toward a limit; [[UDR|karma]] uses a
  separate, unbounded compression curve. See [[For Developers]] for the
  internal functions.

## Population

- Kittens are **individuals**, not a count: each has a name, a personality trait,
  a job, and a rank in the census. The population figure is derived from the
  individuals in the village. See [[Kittens & Jobs]].
- New kittens arrive one at a time on a schedule; jobs assign individuals to
  production roles. Leaders are chosen from among them.
- Reserves (used cryochambers, a [[Time|void-space]] mechanic) hold
  individuals outside normal village life; their names stay visible but traits
  can be obscured by certain [[Religion|pacts]].

## Resources and caps

- Most resources have a storage cap. Caps derive from effects; the cap for
  [[Sorrow|sorrow]] (shown as BLS) is a fixed base raised by each level of the
  Black Core transcendence upgrade. See [[Resources]].
- Producers such as [[Catnip|catnip]] and [[Wood|wood]] fill up to a cap that
  storage buildings like [[Barn|Barns]] raise; resources with no cap, such as
  [[Furs|furs]], accumulate without limit. Some resources are rare/exotic.
- The game distinguishes per-tick, per-second, and per-year production rates.

## Prestige and resets

- Resetting the timeline grants **paragon** and **karma**. [[Paragon|Paragon]]
  boosts storage and production; [[Prestige|karma]] grants happiness (each point
  is +1% happiness, boosting production), earned from total kittens ever through
  a diminishing-returns curve. See [[Prestige]].
- Iron Will is a special no-kittens run mode (see [[Challenges]]). Breaking it
  (building things that require population) asks for confirmation.
- Reset statistics (total resets, total kittens) accumulate across runs.

## Challenges

- Challenges are special rule-sets started from the Challenges tab. Starting one
  marks it **pending**; it activates on the next reset (or instantly for
  Iron Will). See [[Challenges]].
- Completing a challenge stacks a permanent benefit; re-running stacks further
  (compressed by diminishing returns). Active runs apply a penalty instead.
- A pending challenge shows on its start button and on the "apply pending"
  button; both clear once applied.

## Time

- **[[Temporal Flux|Temporal flux]]** builds up over real time while the page is
  closed and fuels accelerating time. See [[Time]].
- Shattering **[[Time Crystal|time crystals]]** jumps the calendar forward (years
  per shatter) and generates **heat**. Heat is spent down over time; heat over
  the cap makes shattering more expensive and is shown in red.
- **Chronoforge** upgrades (stackable, some automated on a delay) improve the
  shatter economy; the Chrono Furnace stores heat for the "use temporal energy"
  flow.
- **[[Void|Void space]]** upgrades spend void; cryochambers store kittens into
  reserve ("used" cryochambers can be fixed back into working ones).

## Naming quirks (do not "fix")

Some display names deliberately differ from internal terms (kept for
compatibility with saves and mods): manpower is shown as **[[Catpower|catpower]]**;
the diplomacy tab is shown as **[[Trade]]**. See [[Glossary]] and
[[For Developers]] for the full list.
