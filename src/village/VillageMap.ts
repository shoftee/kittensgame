import type { Kitten } from "./Kitten";

type CombatStat = "atk" | "def" | "agi" | "str" | "spd" | "hp";

type StatConfig = { base: number; growth: number; bias: number };

export class VillageMap {
  game: GamePage;
  villageLevel = 0;

  /*% explored, affects your priceRatio */
  //TO BE IMPLEMENTED
  exploredLevel = 0;

  // point on map currently being explored
  currentBiome: BiomeName | null = null;
  lastBiome: BiomeName | null = null;

  //current map id
  activeMapId = "cath";

  //level of expedition squad
  explorersLevel = 0;

  //level of your supply depo
  hqLevel = 0;

  //current explorer squad
  squad: Squad = {
    level: 1,
    hp: 50,
    prevHp: 50,
    atk: 2,
    def: 1,
    agi: 1,
    str: 1,
    spd: 1,
  };

  leaderStatIds: Record<CombatStat, number> = {
    atk: 0,
    def: 1,
    agi: 2,
    str: 3,
    spd: 4,
    hp: 5,
  };

  leaderStatConfigs: Record<CombatStat, StatConfig> = {
    atk: { base: 0, growth: 2.5, bias: 0.8 },
    def: { base: 0, growth: 1.25, bias: 0.8 },
    agi: { base: 0, growth: 1.25, bias: 0.8 },
    str: { base: 0, growth: 1.25, bias: 0.8 },
    spd: { base: 0, growth: 1.25, bias: 0.8 },
    hp: { base: 20, growth: 15, bias: 1.0 },
  };

  // Combat frame. Every tick frame is increased by X.
  // There are 100 frames in a round, and every combatant
  // can attack once per X fames adjusted for agi.
  frame = 0;

  // energy/stamina/supplies of your exploration squad
  energy = 70;

  // TODO: in a long run you can probably have multiple maps and multiple expeditions

  // biome fauna:
  // none/neutral/agressive
  // hp/
  defaultFaunaNames = ["giant moth", "mantis", "slime mold"];

  /**
   * biome progression map
   *
   *  badlands (?)
   *   |
   *  desert    ->   blood desert (restricted biome) -> tundra  ->  arctic
   *   | 												/
   *  plain       -\   ...    /->  coast -> stone ocean
   *   |
   *  village . . .  > hills  ->   mountain 	-> volcano
   *   |
   *  forest      _/	 ...	\->  swamps
   *   |											\
   *  rainforest 	->  bone forest (restricted biome) -> savanna  -> ?
   *   |
   *  jungle (?)
   */

  /**
   * terrainPenalty - affects how much cp exploration will cost
   * faunaPenalty - affects mob spawn rate (% chance where x1.0 is 100%)
   *
   * level: current exploration level
   **/

  // todo: aggregate biomes inline?
  maps: {
    name: string;
    title: string;
    description: string;
    biomes: string[];
    unlocked?: boolean | number;
    biomeCached?: Biome[];
  }[] = [
    {
      name: "cath",
      title: "Cath",
      description: "Mystical lands of Cath are full of perils and wonders",
      biomes: [
        "village",
        "plains",
        "forest",
        "hills",
        "boneForest",
        "rainForest",
        "mountain",
        "volcano",
        "desert",
        "bloodDesert",
        "swamp",
      ],
    },
    {
      name: "space",
      title: "Space",
      description: "Black stars and endless seas",
      biomes: ["cath", "redmoon"],
      unlocked: false,
    },
  ];

  // TODO: should we use TabManager wrapper or perhaps
  // separate metadata handling logic to MetaTable?
  biomes: Biome[] = [
    {
      name: "village",
      title: "Village",
      desc: "Improves exploration rate of all biomes",
      terrainPenalty: 0.85,
      biomePenalty: 0.85,
      mobLevel: 1,
      faunaPenalty: 0,
      unlocked: true,
      rewards: [
        {
          name: "catnip",
          value: 20,
          chance: 1,
          width: 0.05,
          multiplier: 1.05,
        },
        {
          name: "wood",
          value: 10,
          chance: 0.95,
          width: 0.15,
          multiplier: 1.05,
        },
      ],
    },
    {
      name: "plains",
      title: "Plains",
      desc: "Improves catnip generation by 1% per level",
      terrainPenalty: 1.0,
      mobLevel: 3,
      faunaNames: ["grass snake", "raptor", "vole"],
      unlocked: true,
      unlocks: {
        biomes: ["hills"],
      },
      effects: {
        catnipRatio: 0.01,
      },
      /**
       * Reward for clearing explored biome.
       * We will follow the same notation and same seasonality where it makes sense
       */
      rewards: [
        {
          name: "catnip",
          value: 100,
          chance: 1,
          width: 0.21,
          multiplier: 1.2,
        },
        {
          name: "wood",
          value: 25,
          chance: 0.75,
          width: 0.15,
          multiplier: 1.15,
        },
      ],
      lore: {
        5: "Legends tell about the time when the whole world been covered with trees",
      },
    },
    {
      name: "hills",
      title: "Hills",
      desc: "TBD",
      mobLevel: 3,
      terrainPenalty: 1.2,
      unlocked: false,
      faunaNames: ["rock lizard", "centipede", "stone toad", "cave bat"],
      unlocks: {
        biomes: ["mountain"],
      },
      evaluateLocks(game) {
        return (
          game.village.getBiomeLevel("plains") >= 5 ||
          game.village.getBiomeLevel("forest") >= 5
        );
      },
      lore: {
        5: "You can see small lizards enjoying the sun",
      },
    },
    {
      name: "forest",
      title: "Forest",
      desc: "Improves your wood production by 1% per level",
      mobLevel: 5,
      lore: {
        5: "It smells really nice",
        10: "The forest is rumored to be endless and covering half of the planet",
        15: "There is something in the forest and no one knows what it is. Not many are sure if it really exists. If it does, it is somewhere deep below, days of travel, years, centuries maybe.",
      },
      terrainPenalty: 1.2,
      faunaPenalty: 1.5,
      unlocked: true,
      unlocks: {
        biomes: ["boneForest"],
      },
      effects: {
        woodRatio: 0.01,
      },
      rewards: [
        {
          name: "wood",
          value: 100,
          chance: 1,
          width: 0.35,
          multiplier: 1.2,
        },
        {
          name: "catnip",
          value: 25,
          chance: 0.65,
          width: 0.15,
          multiplier: 1.15,
        },
      ],
    },
    {
      name: "boneForest",
      title: "Bone Forest",
      terrainPenalty: 1.9,
      mobLevel: 30,
      faunaNames: ["bone spider"],
      unlocked: false,
      evaluateLocks(game) {
        return (
          game.village.getBiomeLevel("forest") >= 25 &&
          game.village.getBiomeLevel("rainForest") >= 5
        );
      },
      lore: {
        5: "A place where trees are made of bones",
      },
    },
    {
      name: "rainForest",
      title: "Rain Forest",
      desc: "TBD",
      terrainPenalty: 1.4,
      mobLevel: 15,
      faunaNames: ["poison frog", "razor leech", "jaguar", "giant centipede"],
      unlocked: false,
      lore: {
        5: "The trees are so tall you don't see where it ends. When the rain starts it can go for hundreds of years.",
        10: "In the fog you can see the mountains. The mountains have eyes and sometimes change places.",
      },
    },
    {
      name: "mountain",
      title: "Mountain",
      desc: "Improves mineral generation by 1% per level",
      mobLevel: 35,
      terrainPenalty: 1.2,
      faunaNames: ["mountain goat", "rock worm", "yeti cub"],
      lore: {
        5: "Remember to grab your mandatory 50 meters of rope. The ascend will take quite some time.",
        10: "A small and larger structures cut from a limestone are towering there. Griffins call this place The White Citadel.",
        15: "Everything is so pale and white we don’t know what exactly is it made of. There are some red marking and drawings everywhere",
        20: "Why is this place called a citadel? You can see some system there. This place is a structure on its own, a ziggurat made of ziggurats.",
      },
      evaluateLocks(game) {
        return game.village.getBiomeLevel("hills") >= 10;
      },
      unlocks: {
        biomes: ["volcano"],
      },
      effects: {
        mineralsRatio: 0.01,
      },
      unlocked: false,
    },
    {
      name: "volcano",
      title: "Volcano",
      desc: "TBD",
      terrainPenalty: 3.5,
      faunaNames: ["magma slug", "lava beetle"],
      unlocked: false,
      mobLevel: 50,
      lore: {
        5: "TBD",
      },
      evaluateLocks(game) {
        return game.village.getBiomeLevel("mountain") >= 25;
      },
    },
    {
      name: "desert",
      title: "Desert",
      desc: "Improves solar panel effectiveness by 1% per level",
      terrainPenalty: 1.5,
      mobLevel: 7,
      faunaNames: ["sand viper", "scorpion", "dune beetle", "sand raptor"],
      unlocked: false,
      lore: {
        5: "An endless white desert with occasional red rock formations",
      },
      evaluateLocks(game) {
        return game.village.getBiomeLevel("plains") >= 15;
      },
      effects: {
        solarFarmRatio: 0.01,
      },
    },
    {
      name: "bloodDesert",
      title: "Crimson Desert",
      desc: "",
      mobLevel: 75,
      terrainPenalty: 1.5,
      faunaNames: ["blood scarab", "crimson basilisk"],
      lore: {
        5: "There are tales of horrible monsters and lost cities and endless deserts of red sand",
        10: "You can travel further. But you don’t really want to see what’s there in the desert.",
        15: "Once there was an ocean of blood. No one knows why, maybe a frozen shard of Redmoon felt there millenia ago.",
      },
      unlocked: false,
    },
    {
      name: "swamp",
      title: "Swamp",
      mobLevel: 25,
      desc: "Everything that is edible is poisonous and so are the trees and the grass and the air is also poisonous slightly",
      terrainPenalty: 1.95,
      faunaNames: ["bog toad", "swamp serpent", "poison spore"],
      lore: {
        5: "Everything here tries to kill you",
        10: "All plants here are poisonous and so are the trees and the water and the air is also poisonous slightly",
        15: "All you can see are the endless swamplands with lost ziggurats and rotten watchtowers",
      },
      unlocked: false,
    },
    // space
    {
      name: "cath",
      title: "Cath",
      desc: "Little pale green dot",
      terrainPenalty: 10,
      lore: {},
      unlocked: true,
    },
    {
      name: "redmoon",
      title: "Redmoon",
      desc: "Red moon description",
      terrainPenalty: 20,
      lore: {
        5: "You know why this moon is red",
        10: "Under the basins, mountains and craters and the endless oceans of red dust you can sense the shape of something giant and snake-like coiled into an impossible knot",
      },
      unlocked: false,
    },
  ];

  constructor(game: GamePage) {
    this.game = game;
    this.resetMap();
  }

  init() {}

  resetMap() {
    this.init();
  }

  toLevel(biome: Biome) {
    // TODO: account for a signifficant penalty for late game biomes
    // const toLevel = 100 * (1 + 1.1 * Math.pow((distance - 1), 2.8)) * Math.pow(data.level + 1, 1.18 + 0.1 * distance);
    return (
      100 *
      (1 +
        1.1 *
          Math.pow((biome.on || 0) + 1, 1.18 + 0.1 * biome.terrainPenalty)) *
      biome.terrainPenalty
    );
  }

  getMap(name: string) {
    for (const i in this.maps) {
      const map = this.maps[i];
      if (map.name == name) {
        return map;
      }
    }
    console.error("Could not find map data for '" + name + "'");
  }

  getBiomes(): Biome[] {
    let mapId = this.activeMapId;
    if (!mapId) {
      mapId = "cath";
    }
    const map = this.getMap(mapId);
    if (!map) {
      console.error("invalid map id: " + mapId);
      return [];
    }
    // const biomeIds = map.biomes;
    if (!map.biomeCached) {
      const biomeCached: Biome[] = [];
      for (const i in this.biomes) {
        const biome = this.biomes[i];
        if (map.biomes.indexOf(biome.name) != -1) {
          biomeCached.push(biome);
        }
      }
      map.biomeCached = biomeCached;
    }
    return map.biomeCached;
  }

  setMap(mapId: string) {
    this.activeMapId = mapId;
  }

  /**
   * Unlock every biome whose conditions are already satisfied.
   * Unlike the unlocks[] signal this does not depend on a level up event,
   * so biomes catch up on load or when unlock rules change.
   */
  updateLocks() {
    for (const i in this.biomes) {
      const biome = this.biomes[i];
      if (
        !biome.unlocked &&
        biome.evaluateLocks &&
        biome.evaluateLocks(this.game)
      ) {
        biome.unlocked = true;
      }
    }
  }

  update() {
    this.updateLocks();

    for (const i in this.biomes) {
      const biome = this.biomes[i];
      if (biome.name == "village") {
        this.game.globalEffectsCached["exploreRatio"] =
          0.1 * ((biome.on || 0) - 1);
      }

      // TODO: take it from the biome
      const faunaNames = biome.faunaNames || this.defaultFaunaNames;
      const faunaName = faunaNames[this.game.rand(faunaNames.length)];

      // 5% of chance to spawn enemy per tick
      if (!biome.fauna || !biome.fauna.length) {
        const spawnChance = 1000 * (biome.faunaPenalty || 1.0);
        if (this.game.rand(10000) <= spawnChance) {
          biome.fauna = [this.createFauna(biome, faunaName)];
        }
      }
    }
    for (const mi in this.maps) {
      const map = this.maps[mi];
      if (map.name == "space") {
        map.unlocked = this.game.space.getProgram("orbitalLaunch").on;
      }
    }

    // always regenerate HP slowly
    if (this.squad.hp < this.getMaxHP()) {
      this.squad.hp += 0.1;
    }

    // only regenerate stamina outside of the combat
    if (this.currentBiome) {
      this.explore(this.currentBiome);
    } else {
      if (this.energy < this.getMaxEnergy()) {
        this.energy += 0.5;
      }

      // cap eneergy and hp
      if (this.energy > this.getMaxEnergy()) {
        this.energy = this.getMaxEnergy();
      }
      // TODO: scale the hp regeneration proportionally to the max HP
      this.squad.hp += 0.1;
    }

    if (this.squad.hp > this.getMaxHP()) {
      this.squad.hp = this.getMaxHP();
    }
  }

  /**
   * Roll a single fauna mob for a biome at its current exploration level (biome.on).
   * HP and mob level carry a +/-15% spawn jitter; pass deterministic=true to get the
   * un-jittered baseline (used by the balance simulator to read average stats).
   */
  createFauna(biome: Biome, faunaName: string, deterministic?: boolean): Fauna {
    // use power law instead of exp law to avoid broken levels on biomes 20+
    const powerLawMultiplier = biome.biomePenalty || 1.0;
    const levelJitter = deterministic ? 1 : 1 + (Math.random() * 2 - 1) * 0.15;
    const hpJitter = deterministic ? 1 : 1 + (Math.random() * 2 - 1) * 0.15;

    const offset = Math.round(
      (biome.mobLevel as number) *
        Math.pow(biome.on as number, 0.6 * powerLawMultiplier),
    );
    let mobLevel = Math.round(
      (biome.mobLevel as number) / 3 +
        (1.8 * Math.pow(biome.on as number, 1.5 * powerLawMultiplier) +
          offset) *
          levelJitter,
    );
    if (mobLevel <= 0) {
      mobLevel = 1;
    }

    const hp = Math.round(15 * Math.pow(mobLevel, 1.25) * hpJitter);
    return {
      title: faunaName,
      level: mobLevel,
      exp: Math.round(8 * Math.pow(mobLevel, 1.5)),
      prevHp: hp,
      maxHp: hp,
      hp: hp,
      atk: Math.round(1.2 * Math.pow(mobLevel, 1.02)),
      def: Math.round(0.6 * Math.pow(mobLevel, 1.01)),
      str: Math.round(0.6 * Math.pow(mobLevel, 1.02)),
      agi: Math.round(1.5 * Math.pow(mobLevel, 1.05)),
      spd: Math.round(1.5 * Math.pow(mobLevel, 1.05)),
    };
  }

  getMaxEnergy() {
    return 70;
  }

  getMaxHP() {
    const leader = this.game.village.leader;
    if (leader && leader.seed !== undefined && leader.seed !== null) {
      const lvl = this.game.village.getCombatLevel(leader.combatExp);
      return this.getStatAtLevel(
        leader.seed,
        lvl,
        this.leaderStatIds.hp,
        this.leaderStatConfigs.hp,
      );
    }
    return 20;
  }

  getExplorationCost() {
    return 0.15 * Math.pow(this.hqLevel, 1.7);
  }

  getCPPerTick(biome: Biome) {
    const exploreCost = this.getExplorationCost();

    let explorationMultiplier = 1;
    let playerLvl = 1;

    const leader = this.game.village.leader;
    if (leader && biome.fauna && biome.fauna.length) {
      playerLvl = this.game.village.getCombatLevel(leader.combatExp);
    }

    let maxFaunaLevel =
      biome.fauna && biome.fauna.length ? biome.fauna[0].level : 0;
    for (let fi = 1; biome.fauna && fi < biome.fauna.length; fi++) {
      if (biome.fauna[fi].level > maxFaunaLevel) {
        maxFaunaLevel = biome.fauna[fi].level;
      }
    }
    const levelDiff = Math.max(0, maxFaunaLevel - playerLvl);
    const drFactor = this.game.getUnlimitedDR(levelDiff, 8);
    explorationMultiplier = Math.max(0, 1 - 0.25 - 0.75 * drFactor);

    return exploreCost * explorationMultiplier;
  }

  explore(biomeId: BiomeName) {
    const biome = this.game.village.getBiome(biomeId);
    if (!biome.val && biome.val !== 0) {
      biome.val = 0;
    }
    if (!biome.on && biome.on !== 0) {
      biome.on = 0;
    }
    if (!biome.cp) {
      biome.cp = 0;
    }

    const exploreCost = this.getExplorationCost();
    const catpower = this.game.resPool.get("manpower");

    // 10 ticks per day
    this.energy -= 0.1;
    if (biome.fauna && biome.fauna.length) {
      // TODO: combat round timeout
      this.combat();

      if (this.squad.hp <= 0) {
        this.currentBiome = null;
        this.game.msg(
          "Expedition squad have been knocked out",
          "important",
          "explore",
        );
      }
      //// do not explore further if obstacle encountered
      //return;
    }

    if (this.energy <= 0) {
      this.energy = 0;
      //this.currentBiome = null;
      //this.game.msg("Your explorers have returned from expedition", "important", "explore");
    }

    // get biome level price based on the terrain difficulty and current explored level
    //const toLevel = 100;
    const toLevel = this.toLevel(biome);

    if (catpower.value >= exploreCost) {
      catpower.value -= exploreCost;

      const cpPerTick = this.getCPPerTick(biome);
      biome.cp += cpPerTick;
      //biome.cp = Math.min(biome.cp, toLevel);

      if (biome.cp >= toLevel) {
        if (biome.on == biome.val) {
          this.onLevelUp(biome);
        } else {
          biome.cp = 0;
          this.grantBiomeRewards(biome);
        }
      }
    }
  }

  combat() {
    const biome = this.game.village.getBiome(
      this.currentBiome as BiomeName,
    ) as Biome & { fauna: Fauna[] };

    this.frame++;
    if (this.frame > 100) {
      this.frame = 0;
    }

    // TODO: handle individual attacker speed
    if (this.frame % 8 != 0) {
      return;
    }

    for (const i in biome.fauna) {
      const fauna = biome.fauna[i];

      // const combatSpeed = 0.1;
      // if (fauna.hp > 0){
      // 	this.hp = this.hp - fauna.atk * combatSpeed;
      // 	fauna.hp -= 2  * combatSpeed;
      // }
      this.attack(this.squad, fauna);
      this.attack(fauna, this.squad);
    }
    const killedFauna = biome.fauna.filter(function (fauna) {
      return fauna.hp <= 0;
    });
    biome.fauna = biome.fauna.filter(function (fauna) {
      return fauna.hp > 0;
    });
    const leader = this.game.village.leader;
    if (leader && killedFauna.length) {
      for (const i in killedFauna) {
        const fauna = killedFauna[i];
        const playerLvl = this.game.village.getCombatLevel(leader.combatExp);
        const newExp = this.getKillExp(
          playerLvl,
          this.squad.efficiency || 1.0,
          fauna.exp,
          fauna.level,
        );
        this.game.msg(
          "You have killed " + fauna.title + ", +" + newExp + "xp",
          null,
          "combat",
        );
        leader.combatExp += newExp;
        const newPlayerLvl = this.game.village.getCombatLevel(leader.combatExp);
        if (newPlayerLvl > playerLvl) {
          this.game.msg(
            $I("village.explore.levelup", [newPlayerLvl]),
            "important",
            "explore",
          );
        }
      }
    }
  }

  getHitRate(src: Squad | Fauna, tgt: Fauna | Squad) {
    // Formulas are courtesy of proto23
    //return ((you.agl+agl_bonus/2)*you.efficiency())/((spd+global.current_m.agl+global.current_m.eva))*130+5;
    const efficiency = src.efficiency ? src.efficiency : 1.0;
    let hitRate =
      ((src.agi * efficiency) / /*tgt.spd */ +tgt.agi) /*+ tgt.evasion*/ * 130 +
      5;

    if (hitRate > 100) {
      hitRate = 100;
    }
    return hitRate;
  }

  /**
   * Returns an EXP value that {src} will get for killing {tgt}
   * @param {*} src
   * @param {*} tgt
   * @returns
   */
  getExp(
    src: { level: number; exp: number },
    tgt: { level: number; lvl: number },
  ) {
    // let df = 1; let ld = this.lvl-you.lvl;
    // if (ld<0) df=Math.sqrt(Math.abs(ld))+Math.abs(ld)*.1*Math.abs(ld);
    // giveExp(this.exp+(this.exp*this.lvl/10<<0)/df);

    const levelDiff = tgt.level - src.level;
    let df = 1;
    if (levelDiff < 0) {
      df =
        Math.sqrt(Math.abs(levelDiff)) +
        Math.abs(levelDiff) * 0.1 * Math.abs(levelDiff);
    }
    const exp = (((src.exp * tgt.lvl) / 10) << 0) / df;
    return exp;
  }

  /*
		Simplified version of above method with additional penalty for efficiency and base exp multiplier
		Courtesy of proto23
	*/
  getKillExp(
    playerLvl: number,
    efficiency: number,
    mobExp: number,
    mobLvl: number,
  ) {
    // Formulas are courtesy of proto23
    return Math.max(
      1,
      Math.round(mobExp * (1 + mobLvl / 10) * (0.4 + efficiency * 0.6)) -
        (playerLvl - 1),
    );
  }

  /**
   * A version of seeded rand that takes string as a seed (mainly used for multiple parameters)
   */
  xmur3(str: string) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return (h ^= h >>> 16) >>> 0;
    };
  }

  getSeededStatRoll(seed: number, level: number, statIndex: number) {
    // xmur3 hash over a composite string key
    const h = this.xmur3(seed + ":" + level + ":" + statIndex);
    return (h() >>> 0) / 0xffffffff;
  }

  // TODO: just pick one seeded RNG method
  rand(v: number) {
    v = Math.imul(v ^ (v >>> 16), 0x85ebca6b);
    v = Math.imul(v ^ (v >>> 13), 0xc2b2ae35);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  }

  getStatAtLevel(seed: number, lvl: number, statID: number, cfg: StatConfig) {
    // bake the randomness based on the stat id to make them grow differently
    const statSeed = (seed ^ (statID * 0xdeadbeef)) >>> 0;

    // bake macro level luck based on the stat seed
    const macroLuck = 0.9 + this.rand(statSeed) * 0.2;

    // stat = base + (level * growthPerLevel * classModifier * macroLuck)
    const curve = cfg.base + lvl * cfg.growth * cfg.bias * macroLuck;

    // add a pseudo-random jitter based on the level
    const jitterSeed = (statSeed ^ (lvl * 0x85ebca6b)) >>> 0;
    const jitter = (this.rand(jitterSeed) - 0.5) * (cfg.growth * 0.5);

    return Math.floor(curve + jitter);
  }

  getLeaderCombatStats(leader: Kitten | null) {
    if (!leader) {
      return null;
    }
    let seed: number | (() => number) | null = leader.seed;

    if (!seed) {
      seed = this.xmur3(leader.name + ":" + leader.surname);
    }
    const lvl = this.game.village.getCombatLevel(leader.combatExp);
    const stats = {} as Record<CombatStat, number>;
    for (const key in this.leaderStatIds) {
      const stat = key as CombatStat;
      const statID = this.leaderStatIds[stat];
      const cfg = dojo.clone(this.leaderStatConfigs[stat]);
      if (!leader.trait) {
        cfg.bias += 0.05;
      }
      stats[stat] = this.getStatAtLevel(seed as number, lvl, statID, cfg);

      if (stats[stat] == 0) {
        stats[stat] = 1;
      }
    }
    return stats;
  }

  updateSquadStats() {
    const leader = this.game.village.leader;
    const stats = leader ? this.getLeaderCombatStats(leader) : null;
    if (stats) {
      this.squad.atk = stats.atk + this.game.getEffect("explorerAtk");
      this.squad.def = stats.def + this.game.getEffect("explorerDef");
      this.squad.agi = stats.agi;
      this.squad.str = stats.str;
      this.squad.spd = stats.spd;
      const maxHp = stats.hp;
      if (this.squad.hp > maxHp) {
        this.squad.hp = maxHp;
      }
    }
  }

  /**
   * Combat stats for a given seed/level. Traitless kittens get a small bias bonus.
   * Pulled out of getLeaderCombatStats so it can be evaluated without a full leader.
   */
  getCombatStatsAt(seed: number, lvl: number, hasTrait?: boolean) {
    const stats = {} as Record<CombatStat, number>;
    for (const key in this.leaderStatIds) {
      const stat = key as CombatStat;
      const statID = this.leaderStatIds[stat];
      const cfg = dojo.clone(this.leaderStatConfigs[stat]);
      if (!hasTrait) {
        cfg.bias += 0.05;
      }
      stats[stat] = this.getStatAtLevel(seed, lvl, statID, cfg);

      if (stats[stat] == 0) {
        stats[stat] = 1;
      }
    }
    return stats;
  }

  attack(src: Squad | Fauna, tgt: Fauna | Squad) {
    // hit change
    const hitChance = this.getHitRate(src, tgt);

    const efficiency = src.efficiency ? src.efficiency : 1;
    let damage = Math.floor(
      src.str * efficiency +
        src.atk -
        (tgt.str + tgt.def) * (0.9 + Math.random() * 0.2),
    ); // +-10% damage variation

    if (damage < 1) {
      damage = 1;
    }

    //console.log(src, "attacks", tgt, "hit chance:", hitChance);
    if (this.game.rand(100) <= hitChance) {
      tgt.hp -= damage;

      if (tgt.hp < 0) {
        tgt.hp = 0;
      }
    }
  }

  grantBiomeRewards(biome: Biome) {
    if (!biome.rewards) {
      return;
    }
    const rewards = this.getBiomeRewards(biome);
    for (const res in rewards) {
      const amt = this.game.resPool.addResEvent(
        res as ResourceName,
        rewards[res],
      );
      if (amt > 0) {
        const resPool = this.game.resPool.get(res as ResourceName);
        const name = resPool.title || res;
        let msg =
          "Your explorers have brought " +
          this.game.getDisplayValueExt(amt) +
          " " +
          name;
        let type = null;
        if (res == "titanium" || res == "blueprint" || res == "relic") {
          msg += "!";
          type = "notice";
        }
        this.game.msg(msg, type, "explore");
      }
    }
  }

  onLevelUp(biome: Biome) {
    biome.cp = 0;
    if ((biome.on || 0) === (biome.val || 0)) {
      biome.on = (biome.on || 0) + 1;
    }
    biome.val = (biome.val || 0) + 1;

    if (biome.unlocks) {
      this.game.unlock(biome.unlocks);
    }

    this.grantBiomeRewards(biome);
  }

  getBiomeRewards(biome: Biome) {
    const rewards = biome.rewards as NonNullable<Biome["rewards"]>;
    const resources: Record<string, number> = {};
    for (const i in rewards) {
      const reward = rewards[i];
      const resourcePassedNormalTradeAmount =
        this.game.math.binominalRandomInteger(1, reward.chance);
      const fuzzedNormalAmount = this.game.diplomacy._fuzzGainedAmount(
        resourcePassedNormalTradeAmount,
        reward.width,
      );

      const multiplier = Math.pow(biome.val || 0, reward.multiplier | 1.2);
      resources[reward.name] = fuzzedNormalAmount * reward.value * multiplier;
    }
    return resources;
  }

  getExploreRatio() {
    return (this.villageLevel - 1) * 0.1;
  }

  getPriceReduction() {
    return Math.sqrt(this.exploredLevel - 1) * 0.00002;
  }

  updateEffectCached() {
    this.game.globalEffectsCached["mapPriceReduction"] =
      -this.getPriceReduction();

    // update cached effects based on the explored biomes
    for (const i in this.biomes) {
      const biome = this.biomes[i];
      if (!biome.unlocked) {
        continue;
      }
      for (const effect in biome.effects) {
        const effectVal = biome.effects[effect];
        this.game.globalEffectsCached[effect] += effectVal * (biome.on || 0);
      }
    }
  }

  save() {
    return {
      hqLevel: this.hqLevel,
      energy: this.energy,
      explorersLevel: this.explorersLevel,
    };
  }

  load(data: { hqLevel?: number; energy?: number; explorersLevel?: number }) {
    this.hqLevel = data.hqLevel || 0;
    this.energy = data.energy || 100;
    this.explorersLevel = data.explorersLevel || 0;
  }
}

registerClass("classes.village.Map", VillageMap);
