/* global
    WStatsPanel
*/

dojo.declare(
  "classes.managers.StatsManager",
  com.nuclearunicorn.core.TabManager,
  {
    game: null,

    stats: [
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
    ],

    statsCurrent: [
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
    ],

    statGroups: null,

    constructor: function (game) {
      this.game = game;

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
    },

    resetState: function () {
      for (var i = 0; i < this.stats.length; i++) {
        var stat = this.stats[i];
        stat.val = 0;
        stat.unlocked = stat.defaultUnlocked || false;
      }

      for (i = 0; i < this.statsCurrent.length; i++) {
        var stat = this.statsCurrent[i];
        stat.val = 0;
        stat.unlocked = stat.defaultUnlocked || false;
      }
    },

    save: function (saveData) {
      saveData.stats = this.filterMetadata(this.stats, ["name", "val"]);
      saveData.statsCurrent = this.filterMetadata(this.statsCurrent, [
        "name",
        "val",
      ]);
    },

    load: function (saveData) {
      this.loadMetadata(this.stats, saveData.stats, "stats");
      this.loadMetadata(
        this.statsCurrent,
        saveData.statsCurrent,
        "statsCurrent",
      );
    },

    getStat: function (name) {
      return this.getMeta(name, this.stats);
    },

    getStatCurrent: function (name) {
      var stat = this.getMeta(name, this.statsCurrent);
      if (stat.calculate) {
        stat.val = stat.calculate(this.game);
      }
      return stat;
    },

    resetStatsCurrent: function () {
      for (var i in this.statsCurrent) {
        this.statsCurrent[i].val = 0;
      }
    },

    update: function () {
      var groups = [this.stats, this.statsCurrent];
      for (var g = 0; g < groups.length; g++) {
        var group = groups[g];
        for (var i in group) {
          var stat = group[i];
          if (stat.calculate) {
            stat.val = stat.calculate(this.game);
          }
          if (stat.val != 0) {
            stat.unlocked = true;
          }
        }
      }
    },

    unlockAll: function () {
      for (var i in this.statsCurrent) {
        this.statsCurrent[i].unlocked = true;
      }
      for (var i in this.stats) {
        this.stats[i].unlocked = true;
      }
    },
  },
);

class StatsTab extends com.nuclearunicorn.game.ui.tab {
  constructor() {
    // dojo chained the subclass ctor into the base with the SAME arguments,
    // so the base ctor still received (opts, game) and set tabName/tabId.
    // Forward everything to preserve that behavior.
    super(...arguments);
    this.container = null;
  }

  buildGroups() {
    return this.game.stats.statGroups.map((statGroup) => ({
      title: statGroup.title,
      stats: statGroup.group.map((stat) => {
        const isRunNumber = stat.name == "totalResets";
        const displayVal = isRunNumber ? Number(stat.val) + 1 : stat.val;

        const title = stat.unlocked ? stat.title : "???";
        const value = stat.unlocked
          ? typeof displayVal == "number"
            ? this.game.getDisplayValueExt(displayVal)
            : String(displayVal)
          : "";

        return { name: stat.name, title, value };
      }),
    }));
  }

  render(container) {
    this.container = container;
    this.update();
  }

  update() {
    React.render(
      $r(WStatsPanel, {
        groups: this.buildGroups(),
      }),
      this.container,
    );
  }
}

registerClass("classes.tab.StatsTab", StatsTab);
