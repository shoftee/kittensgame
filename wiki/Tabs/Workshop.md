---
tags:
  - tabs
---

# Workshop

The **Workshop** tab is where you craft goods and buy upgrades. It appears while you have an active [[Buildings/Workshop|Workshop]] building, and Workshops and [[Factory|Factories]] raise your craft bonus.

## What the tab has

- **Craft effectiveness: +N%**: a readout at the top left showing your total craft bonus, applied to every craft. It comes from buildings and upgrades.
- **Hide researched upgrades**: a checkbox that hides upgrades you have already bought.
- **Upgrades**: purchases that improve production, storage, and efficiency.
- **Crafting**: recipes that convert one or more resources into another. This panel appears after **Construction** is researched. Each craft button makes exactly one craft; bulk crafting uses the shortcuts in the left-panel craft list. Side tables list **Stuff** (how many of each craftable you can make) and **Engineer Consumption**.
- **Zebra Upgrades**: appears once you have a **Zebra Workshop**.

Each crafted resource has its own page with its exact recipe inputs. See the crafted list on [[Resources]].

## The crafted science goods

A chain of crafts feeds the late tech tree:

> **parchment** (from furs) → **manuscript** (culture + parchment) → **compendium** (science + manuscript) → **blueprint** (science + compendium)

Later [[Science|techs]] cost these goods.

## Refining

The [[Bonfire]] tab has a **Refine catnip** action that turns 100 catnip into wood. Craft effectiveness does not apply to it; its output uses the refine bonus instead. The **Catnip Enrichment** upgrade lowers its cost to 50 catnip.

## Making crafting better

- Workshops and Factories raise your **craft bonus**, giving more output per craft.
- **Mechanization** unlocks the **Engineer** job and the Factory. Each Factory gives one engineer slot; the Crafting panel header reads **Free engineers: X / Y**.
- Engineers are assigned to individual recipes with the **[-]** / **[+]** links and the **[-N]** / **[+N]** links (5, 25, and 100, each shown once you have that many engineers).
- At normal speed, each engineer makes one craft per 10 minutes. This rate is multiplied by the **Engineers expertise** bonus of the engineer's rank and doubled by **Neural Networks**, and divided by the recipe's **Craft difficulty**. Each rank an engineer sits below the recipe's **Engineer's optimal rank** lowers that engineer's contribution by 15%.
- Some upgrades speed engineers or raise specific outputs.

## The craft list (left panel)

Below the resource list in the left column is the **craft list**, a quick way to make crafted goods without opening the Workshop tab. It appears once you build a **Workshop**.

- Each row is a **craftable** resource whose recipe you've unlocked.
- Next to the resource's amount are four shortcut buttons that craft 1% (at least 1 craft), 5% (at least 25), 10% (at least 100), or **all** of what you can afford. Hovering a shortcut shows how much of each input it costs.
- The buttons are labelled **+N** with the output amount, which factors in your **craft bonus**. With **Use percentage values for craft/trade/sacrifice buttons** on in [[Settings]], they read **1%**, **5%**, and **10%** instead.
- Use the **gear icon** on the craft list to hide or show rows, like the resource list.
- Some resources (like blueprint) start in the top resource list and move down to the craft list only once you unlock their recipe.

## Pinned buttons (between the two lists)

Between the resource list and the craft list is a small **Trade** panel of pinned quick buttons:

- **Pinned trades**: one button per trade race you've pinned, like **Trade Lizards**. Click one to send as many caravans to that race as you can afford. You pin a race from its **embassy** in the [[Trade|Trade tab]] (the `[ ]` / `[v]` pin link).
- **Pinned loadouts**: one button per pinned [[Kittens & Jobs|loadout]]. Click one to switch your workforce to that loadout instantly. You pin a loadout from the loadout list in the Village tab.

## Workshop upgrades

The Workshop also sells upgrades that improve production, storage, and efficiency. This is the full list, grouped by what they affect.

### Food and wood

| Upgrade               | What it does                                     |
| --------------------- | ------------------------------------------------ |
| **Mineral Hoes**      | +50% farmer (catnip) output                      |
| **Iron Hoes**         | +30% farmer output                               |
| **Mineral Axe**       | +70% woodcutter output                           |
| **Iron Axe**          | +50% woodcutter output                           |
| **Steel Axe**         | +50% woodcutter output                           |
| **Titanium Axe**      | +50% woodcutter output                           |
| **Alloy Axe**         | +50% woodcutter output                           |
| **Unobtainium Axe**   | +50% woodcutter output                           |
| **Reinforced Saw**    | +20% Lumber Mill output                          |
| **Steel Saw**         | +20% Lumber Mill output                          |
| **Titanium Saw**      | +15% Lumber Mill output                          |
| **Alloy Saw**         | +15% Lumber Mill output                          |
| **Unobtainium Saw**   | +25% Lumber Mill output                          |
| **Catnip Enrichment** | **Refine catnip** costs 50 catnip instead of 100 |

### Storage

| Upgrade                   | What it does                                                                                   |
| ------------------------- | ---------------------------------------------------------------------------------------------- |
| **Expanded Barns**        | +75% wood and iron storage                                                                     |
| **Reinforced Barns**      | +80% wood and iron storage                                                                     |
| **Titanium Barns**        | +100% storage                                                                                  |
| **Alloy Barns**           | +100% storage                                                                                  |
| **Concrete Barns**        | +75% storage                                                                                   |
| **Reinforced Warehouses** | +25% storage                                                                                   |
| **Titanium Warehouses**   | +50% storage                                                                                   |
| **Alloy Warehouses**      | +45% storage                                                                                   |
| **Concrete Warehouses**   | +35% storage                                                                                   |
| **Storage Bunkers**       | +20% storage                                                                                   |
| **Silos**                 | Warehouses can store catnip                                                                    |
| **Refrigeration**         | +75% max catnip                                                                                |
| **Concrete Pillars**      | +5% barn and warehouse storage; unlocks Concrete Warehouses, Concrete Barns, and Concrete Huts |

### Hunting and catpower

| Upgrade            | What it does                           |
| ------------------ | -------------------------------------- |
| **Composite Bow**  | +50% catpower production               |
| **Crossbow**       | +25% catpower production               |
| **Railgun**        | +25% catpower production               |
| **Bolas**          | Hunts yield more (also in [[Hunting]]) |
| **Hunting Armour** | Hunts yield more                       |
| **Steel Armour**   | Hunts yield more                       |
| **Alloy Armour**   | Hunts yield more                       |
| **Nanosuits**      | Hunts yield more                       |

### Housing

| Upgrade              | What it does         |
| -------------------- | -------------------- |
| **Ironwood Huts**    | -50% Hut price ratio |
| **Concrete Huts**    | -30% Hut price ratio |
| **Unobtainium Huts** | -25% Hut price ratio |
| **Eludium Huts**     | -10% Hut price ratio |

### Energy and storage rifts

| Upgrade                  | What it does                                                               |
| ------------------------ | -------------------------------------------------------------------------- |
| **Photovoltaic Cells**   | +50% Solar Farm output                                                     |
| **Thin Film Cells**      | +15% Solar Farm output in winter                                           |
| **Quantum Dot Cells**    | With Thin Film Cells, +30% Solar Farm output in every season except summer |
| **Solar Satellites**     | Satellites generate energy instead of consuming it                         |
| **Energy Rifts**         | Accelerators create pocket-dimension storage                               |
| **Stasis Chambers**      | +95% Energy Rift storage                                                   |
| **Void Energy**          | +75% Energy Rift storage                                                   |
| **Dark Energy**          | +250% Energy Rift storage                                                  |
| **Tachyon Accelerators** | +500% Energy Rift storage                                                  |
| **LHC**                  | Accelerators add to max science                                            |
| **Hydro Plant Turbines** | +15% Hydro Plant output                                                    |

### Trade and shipping

| Upgrade                     | What it does                            |
| --------------------------- | --------------------------------------- |
| **Caravanserai**            | Tradeposts slightly raise race standing |
| **Expanded Cargo**          | +1% Harbour capacity per ship           |
| **Barges**                  | +50% Harbour coal storage               |
| **Reactor Vessel**          | +5% ship limit per reactor              |
| **Freightful Exchange**     | +50% trade volume                       |
| **Transport Superposition** | +50% trade volume                       |

### Coal, smelting, and calcining

| Upgrade                   | What it does                          |
| ------------------------- | ------------------------------------- |
| **Coal Furnace**          | Smelters produce coal                 |
| **Deep Mining**           | Mines also produce coal               |
| **Pyrolysis**             | +20% coal output                      |
| **Electrolytic Smelting** | +95% Smelter output                   |
| **Gold Ore**              | A portion of smelted ore becomes gold |
| **Nuclear Smelters**      | Smelters produce titanium             |
| **Oxidation**             | +95% calciner iron, +285% titanium    |
| **Rotary Kiln**           | +75% calciner iron, +225% titanium    |
| **Fluidized Reactors**    | +100% calciner iron, +300% titanium   |
| **Steel Plants**          | 10% of calciner iron becomes steel    |
| **Automated Plants**      | Steel Plants boosted by craft ratio   |
| **Nuclear Plants**        | Steel Plants +2% per reactor          |
| **Orbital Geodesy**       | Quarries provide uranium              |

### Printing and factories

| Upgrade                  | What it does                                      |
| ------------------------ | ------------------------------------------------- |
| **Printing Press**       | Steamworks auto-print manuscripts                 |
| **Offset Press**         | Printing press 4x effective                       |
| **Photolithography**     | Printing press 4x effective                       |
| **Workshop Automation**  | Yearly auto-refine of capped craftables           |
| **Advanced Automation**  | Automation fires twice a year                     |
| **Pneumatic Press**      | Automation converts iron to plates                |
| **High Pressure Engine** | Steamworks use 20% less coal                      |
| **Fuel Injectors**       | Steamworks use 20% less coal                      |
| **Factory Logistics**    | Factories give a bigger craft bonus               |
| **Carbon Sequestration** | Factories can capture pollution with extra energy |
| **Factory Optimization** | Better engineers; +1 queue slot                   |
| **Factory Robotics**     | Better engineers; +2 queue slots                  |
| **Space Engineers**      | Better engineers; +2 queue slots                  |
| **AI Engineers**         | Better engineers; +3 queue slots                  |
| **Chronoengineers**      | Engineers work during time skips; +3 queue slots  |
| **Space Manufacturing**  | Factories boost space production                  |
| **Uplink**               | Data Centers and Bio Labs boost each other        |
| **Starlink**             | +1% Bio Lab bonus per Data Center                 |
| **Cryocomputing**        | Data Centers use 50% less energy                  |
| **Machine Learning**     | +10% Data Center per AI Core                      |

### Science and observatories

| Upgrade                    | What it does                                                             |
| -------------------------- | ------------------------------------------------------------------------ |
| **Celestial Mechanics**    | Celestial events generate extra science                                  |
| **CAD System**             | +1% blueprint craft bonus per Library, Academy, Observatory, and Bio Lab |
| **SETI**                   | Astronomical events are observed automatically                           |
| **Astrolabe**              | +50% Observatory max science                                             |
| **Titanium Reflectors**    | +2% Library per Observatory                                              |
| **Unobtainium Reflectors** | +2% Library per Observatory                                              |
| **Eludium Reflectors**     | +2% Library per Observatory                                              |
| **Prospecting**            | Iron extractable from meteors                                            |
| **Geodesy**                | Geologists more effective; find gold                                     |
| **Mining Drill**           | Geologists more effective                                                |
| **Unobtainium Drill**      | Geologists more effective                                                |

### Oil and bio labs

| Upgrade                | What it does                                 |
| ---------------------- | -------------------------------------------- |
| **Pumpjack**           | +45% Oil Well output (uses energy)           |
| **Oil Refinery**       | +35% Oil Well output                         |
| **Oil Distillation**   | +75% Oil Well output                         |
| **Factory Processing** | +5% kerosene refinement per factory          |
| **Petri Dishes**       | Each Bio Lab improves compendium craft ratio |
| **Biofuel Processing** | Bio Labs convert catnip to oil               |
| **GM Catnip**          | +60% Bio Lab oil yield                       |

### Unicorns and alicorns

| Upgrade               | What it does                        |
| --------------------- | ----------------------------------- |
| **Unicorn Selection** | +25% Unicorn Pasture effectiveness  |
| **Alicorn Stable**    | +0.2 max alicorns (challenge-gated) |

### Skills

| Upgrade                | What it does                         |
| ---------------------- | ------------------------------------ |
| **Logistics**          | Kitten skills 15% more effective     |
| **Augmentations**      | Kitten skills 100% more effective    |
| **Telecommunication**  | Kittens learn skills from each other |
| **Neural Networks**    | Engineers twice as effective         |
| **Robotic Assistance** | Workers need 25% less catnip         |
| **Register**           | Leaders manage jobs by experience    |

### Reactors

| Upgrade              | What it does                    |
| -------------------- | ------------------------------- |
| **Enriched Uranium** | Reactors use 25% less uranium   |
| **Cold Fusion**      | +25% reactor energy output      |
| **Thorium Reactors** | +25% reactor output via thorium |
| **Enriched Thorium** | Reactors use 25% less thorium   |

### Space travel and starcharts

| Upgrade                    | What it does                                              |
| -------------------------- | --------------------------------------------------------- |
| **Antimatter Drive**       | Faster space travel                                       |
| **Thorium Drive**          | Faster space travel                                       |
| **Hubble Space Telescope** | +30% starchart production                                 |
| **Satellite Navigation**   | -1.25% ship starchart per satellite                       |
| **Satellite Radio**        | +0.5% Broadcast Tower per satellite                       |
| **Astrophysicists**        | Scholars generate starcharts                              |
| **Antimatter Bases**       | Moon Bases use 50% less energy                            |
| **AI Bases**               | +10% Moon Base per AI Core                                |
| **Antimatter Fission**     | Better eludium production                                 |
| **Antimatter Reactors**    | +95% max science from Research Vessels and Space Beacons  |
| **Advanced AM Reactors**   | +150% max science from Research Vessels and Space Beacons |
| **Void Reactors**          | +400% max science from Research Vessels and Space Beacons |
| **Relic Station**          | Space Beacons reverse-engineer relics                     |
| **Microwarp Reactors**     | +75% unobtainium production (Lunar Outposts)              |
| **Planet Busters**         | Hissmeowra output doubled                                 |
| **Spice Navigation**       | Unlocks the Navigation Relay                              |
| **Long-range Spaceships**  | Unlocks the Space Shuttle                                 |

### Time and void

| Upgrade                  | What it does                                                 |
| ------------------------ | ------------------------------------------------------------ |
| **Chronoforge**          | Unlocks the Chronoforge and time skips                       |
| **Tachyon Moderator**    | Unlocks Chronoforge controlled delay                         |
| **Flux Condensator**     | Chronospheres affect craftable resources                     |
| **Void Aspiration**      | Unlocks Void Hoover and Void Rifts                           |
| **Distortion**           | +2 days to Chronocontrol                                     |
| **Chronosurge**          | Chronospheres generate temporal flux                         |
| **Invisible Black Hand** | Unlocked by **Blackchain**; enables crashing the [[Blackcoin | blackcoin]] market |

## Related

- [[Resources]]: craft inputs
- [[Science]]: the crafted goods feed the tech tree
- [[Bonfire]]: the Workshop and Factory
- [[Buildings/Workshop|Workshop]] and [[Factory]]: craft bonus and engineer slots
- [[Village/Kittens & Jobs|Kittens & Jobs]]: engineers craft automatically
- [[Blackcoin]]: the Invisible Black Hand
- [[Queue Cap]]: where the "+N queue slots" bonuses apply
