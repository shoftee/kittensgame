import { TabManager } from "./TabManager";

export class StatsManager extends TabManager {
  stats: Stat[];
  statsCurrent: Stat[];
  statGroups: StatGroup[];

  constructor(game: GamePage) {
    super();

    this.game = game;

    this.stats = [
      {
        name: "totalKittens",
        title: $I("stats.kittens.total"),
        val: 0,
        unlocked: true,
        defaultUnlocked: true,
      },
      {
        name: "kittensDead",
        title: $I("stats.kittens.dead"),
        val: 0,
        unlocked: true,
        defaultUnlocked: true,
      },
      {
        name: "totalYears",
        title: $I("stats.years.total"),
        val: 0,
        unlocked: true,
        defaultUnlocked: true,
      },
      {
        name: "totalResets",
        title: $I("stats.run.number"),
        val: 0,
        unlocked: true,
        defaultUnlocked: true,
      },
      {
        name: "totalParagon",
        title: $I("stats.paragon.total"),
        val: 0,
        unlocked: false,
      },
      {
        name: "eventsObserved",
        title: $I("stats.events.total"),
        val: 0,
        unlocked: false,
      },
      {
        name: "unicornsSacrificed",
        title: $I("stats.unicorns"),
        val: 0,
        unlocked: false,
      },
      {
        name: "buildingsConstructed",
        title: $I("stats.buildings"),
        val: 0,
        unlocked: false,
      },
      {
        name: "totalClicks",
        title: $I("stats.clicks.total"),
        val: 0,
        unlocked: false,
      },
      {
        name: "totalTrades",
        title: $I("stats.trades.total"),
        val: 0,
        unlocked: false,
      },
      {
        name: "totalCrafts",
        title: $I("stats.crafts.total"),
        val: 0,
        unlocked: false,
      },
      {
        name: "averageKittens",
        title: $I("stats.kittens.avg"),
        val: 0,
        calculate: function (game) {
          return (game.stats.getStat("totalYears") as Stat).val != 0
            ? (game.stats.getStat("totalKittens") as Stat).val /
                Math.ceil((game.stats.getStat("totalYears") as Stat).val / 100)
            : 0;
        },
        unlocked: false,
      },
      {
        name: "transcendenceTier",
        title: $I("stats.transcendenceTier"),
        val: 0,
        calculate: function (game) {
          return game.religion.transcendenceTier;
        },
        unlocked: false,
      },
      {
        name: "totalChallengesCompleted",
        title: $I("stats.challenges.total"),
        val: 0,
        calculate: function (game) {
          return game.challenges.getCountCompletions();
        },
        unlocked: false,
      },
    ];

    this.statsCurrent = [
      {
        name: "totalTrades",
        title: $I("stats.trades.current"),
        val: 0,
        unlocked: false,
      },
      {
        name: "totalCrafts",
        title: $I("stats.crafts.current"),
        val: 0,
        unlocked: false,
      },
      {
        name: "averageKittens",
        title: $I("stats.kittens.current"),
        val: 0,
        calculate: function (game) {
          return game.calendar.year != 0
            ? game.resPool.get("kittens").value /
                Math.ceil(game.calendar.year / 100)
            : 0;
        },
      },
      {
        name: "timePlayed",
        title: $I("stats.time.current"),
        val: 0,
        calculate: function (game) {
          return game.toDisplaySeconds(
            (game.calendar.trueYear() *
              game.calendar.seasonsPerYear *
              game.calendar.daysPerSeason *
              game.calendar.ticksPerDay) /
              game.ticksPerSecond,
          );
        },
        unlocked: false,
      },
    ];

    this.statGroups = [
      {
        group: this.stats,
        title: $I("stats.group.all"),
      },
      {
        group: this.statsCurrent,
        title: $I("stats.group.current"),
      },
    ];
  }

  resetState(): void {
    for (let i = 0; i < this.stats.length; i++) {
      const stat = this.stats[i];
      stat.val = 0;
      stat.unlocked = stat.defaultUnlocked || false;
    }

    for (let i = 0; i < this.statsCurrent.length; i++) {
      const stat = this.statsCurrent[i];
      stat.val = 0;
      stat.unlocked = stat.defaultUnlocked || false;
    }
  }

  save(saveData: SaveData): void {
    saveData.stats = this.filterMetadata(this.stats, ["name", "val"]);
    saveData.statsCurrent = this.filterMetadata(this.statsCurrent, [
      "name",
      "val",
    ]);
  }

  load(saveData: SaveData): void {
    this.loadMetadata(this.stats, saveData.stats, "stats");
    this.loadMetadata(this.statsCurrent, saveData.statsCurrent, "statsCurrent");
  }

  getStat(name: string): Stat | undefined {
    return this.getMeta(name, this.stats);
  }

  getStatCurrent(name: string): Stat {
    const stat = this.getMeta(name, this.statsCurrent) as Stat;
    if (stat.calculate) {
      stat.val = stat.calculate(this.game) as number;
    }
    return stat;
  }

  resetStatsCurrent(): void {
    for (const i in this.statsCurrent) {
      this.statsCurrent[i].val = 0;
    }
  }

  update(): void {
    const groups = [this.stats, this.statsCurrent];
    for (let g = 0; g < groups.length; g++) {
      const group = groups[g];
      for (const i in group) {
        const stat = group[i];
        if (stat.calculate) {
          stat.val = stat.calculate(this.game) as number;
        }
        if (stat.val != 0) {
          stat.unlocked = true;
        }
      }
    }
  }

  unlockAll(): void {
    for (const i in this.statsCurrent) {
      this.statsCurrent[i].unlocked = true;
    }
    for (const i in this.stats) {
      this.stats[i].unlocked = true;
    }
  }
}

registerClass("classes.managers.StatsManager", StatsManager);
