// @ts-check
class StatsManager extends com.nuclearunicorn.core.TabManager {
  constructor(game) {
    super();

    /** @type {GamePage} */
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
          return game.stats.getStat("totalYears").val != 0
            ? game.stats.getStat("totalKittens").val /
                Math.ceil(game.stats.getStat("totalYears").val / 100)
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

  resetState() {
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

  save(saveData) {
    saveData.stats = this.filterMetadata(this.stats, ["name", "val"]);
    saveData.statsCurrent = this.filterMetadata(this.statsCurrent, [
      "name",
      "val",
    ]);
  }

  load(saveData) {
    this.loadMetadata(this.stats, saveData.stats, "stats");
    this.loadMetadata(this.statsCurrent, saveData.statsCurrent, "statsCurrent");
  }

  getStat(name) {
    return this.getMeta(name, this.stats);
  }

  getStatCurrent(name) {
    const stat = this.getMeta(name, this.statsCurrent);
    if (stat.calculate) {
      stat.val = /** @type {number} */ (stat.calculate(this.game));
    }
    return stat;
  }

  resetStatsCurrent() {
    for (const i in this.statsCurrent) {
      this.statsCurrent[i].val = 0;
    }
  }

  update() {
    const groups = [this.stats, this.statsCurrent];
    for (let g = 0; g < groups.length; g++) {
      const group = groups[g];
      for (const i in group) {
        const stat = group[i];
        if (stat.calculate) {
          stat.val = /** @type {number} */ (stat.calculate(this.game));
        }
        if (stat.val != 0) {
          stat.unlocked = true;
        }
      }
    }
  }

  unlockAll() {
    for (const i in this.statsCurrent) {
      this.statsCurrent[i].unlocked = true;
    }
    for (const i in this.stats) {
      this.stats[i].unlocked = true;
    }
  }
}

registerClass("classes.managers.StatsManager", StatsManager);

class StatsTab extends com.nuclearunicorn.game.ui.tab {
  render(container) {
    // The tab's content div persists across renders, so the root is created
    // once and reused.
    if (!this.reactRoot) {
      this.reactRoot = createRoot(container);
    }
    renderSync(this.reactRoot, $r(WStatsTab, { game: this.game }));
  }
}

registerClass("classes.tab.StatsTab", StatsTab);
