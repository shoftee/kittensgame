// @ts-check

class AchievementsManager extends com.nuclearunicorn.core.TabManager {
  constructor(game) {
    super(...arguments);
    this.game = game;
    this.badgesUnlocked = false;

    this.achievements = AchievementData.createAchievements();
    this.badges = AchievementData.createBadges();
  }

  get(name) {
    return this.getMeta(name, this.achievements);
  }

  getBadge(name) {
    return this.getMeta(name, this.badges);
  }

  _unlockBadge(badge) {
    badge.unlocked = true;
    this.game.achievements.badgesUnlocked = true;
  }

  _unlockAchievement(ach) {
    if (!ach.unlocked) {
      ach.unlocked = true;
      this.game.msg($I("achievements.msg.unlock", [ach.title]));
      this.game.achievementTab.visible = true;
    }
  }

  _unlockStarAchievement(ach) {
    if (!ach.starUnlocked) {
      ach.starUnlocked = true;
      this.game.msg($I("achievements.msg.starUnlock", [ach.title]));
      this.game.achievementTab.visible = true;
    }
  }

  unlockBadge(name) {
    this._unlockBadge(this.getBadge(name));
  }

  unlockAchievement(name) {
    this._unlockAchievement(this.get(name));
  }

  unlockStarAchievement(name) {
    this._unlockStarAchievement(this.get(name));
  }

  hasUnlocked() {
    for (let i = 0; i < this.achievements.length; i++) {
      if (this.achievements[i].unlocked) {
        return true;
      }
    }
    return false;
  }

  update() {
    for (const i in this.achievements) {
      const ach = this.achievements[i];
      if (!ach.unlocked && ach.condition && ach.condition.call(this)) {
        this._unlockAchievement(ach);
      }
      if (
        !ach.starUnlocked &&
        ach.starCondition &&
        ach.starCondition.call(this)
      ) {
        this._unlockStarAchievement(ach);
      }
    }

    for (const i in this.badges) {
      const badge = this.badges[i];
      if (!badge.unlocked && badge.condition && badge.condition.call(this)) {
        this._unlockBadge(badge);
      }
    }

    //Mess with the player a little bit.
    if (this.game.rand(100) < 10) {
      //10% chance of 5 hourglass symbols
      this.getBadge("lostDates").title = "\u231b".repeat(5);
    } else {
      //90% chance to be normal
      this.getBadge("lostDates").title = "Lost Dates";
    }
  }

  resetState() {
    for (let i = 0; i < this.achievements.length; i++) {
      const ach = this.achievements[i];
      ach.unlocked = false;
      ach.starUnlocked = false;
    }

    this.badgesUnlocked = false;
    for (let i = 0; i < this.badges.length; i++) {
      const badge = this.badges[i];
      badge.unlocked = false;
    }
  }

  save(saveData) {
    saveData.achievements = this.filterMetadata(this.achievements, [
      "name",
      "unlocked",
      "starUnlocked",
    ]);
    saveData.ach = {
      badgesUnlocked: this.badgesUnlocked,
      badges: this.filterMetadata(this.badges, ["name", "unlocked"]),
    };
  }

  load(saveData) {
    this.loadMetadata(this.achievements, saveData.achievements, "achievements");

    const ach = saveData.ach || {};
    this.badgesUnlocked = ach.badgesUnlocked || false;
    if (ach.badges) {
      this.loadMetadata(this.badges, ach.badges, "badges");
    }
  }

  unlockAll() {
    for (const i in this.achievements) {
      this.achievements[i].unlocked = true;
    }
    this.game.msg("All achievements are unlocked");
  }
}

registerClass("classes.managers.AchievementsManager", AchievementsManager);
