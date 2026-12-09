import { TabManager } from "./TabManager";
import AchievementData from "../data/achievement-data";

export class AchievementsManager extends TabManager {
  badgesUnlocked = false;
  achievements: Achievement[] = AchievementData.createAchievements();
  badges: Badge[] = AchievementData.createBadges();

  constructor(game: GamePage) {
    super();
    this.game = game;
  }

  get(name: string): Achievement | undefined {
    return this.getMeta(name, this.achievements);
  }

  getBadge(name: string): Badge | undefined {
    return this.getMeta(name, this.badges);
  }

  _unlockBadge(badge: Badge): void {
    badge.unlocked = true;
    this.game.achievements.badgesUnlocked = true;
  }

  _unlockAchievement(ach: Achievement): void {
    if (!ach.unlocked) {
      ach.unlocked = true;
      this.game.msg($I("achievements.msg.unlock", [ach.title]));
      this.game.achievementTab.visible = true;
    }
  }

  _unlockStarAchievement(ach: Achievement): void {
    if (!ach.starUnlocked) {
      ach.starUnlocked = true;
      this.game.msg($I("achievements.msg.starUnlock", [ach.title]));
      this.game.achievementTab.visible = true;
    }
  }

  unlockBadge(name: string): void {
    this._unlockBadge(this.getBadge(name) as Badge);
  }

  unlockAchievement(name: string): void {
    this._unlockAchievement(this.get(name) as Achievement);
  }

  unlockStarAchievement(name: string): void {
    this._unlockStarAchievement(this.get(name) as Achievement);
  }

  hasUnlocked(): boolean {
    for (let i = 0; i < this.achievements.length; i++) {
      if (this.achievements[i].unlocked) {
        return true;
      }
    }
    return false;
  }

  update(): void {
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
      (this.getBadge("lostDates") as Badge).title = "\u231b".repeat(5);
    } else {
      //90% chance to be normal
      (this.getBadge("lostDates") as Badge).title = "Lost Dates";
    }
  }

  resetState(): void {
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

  save(saveData: SaveData): void {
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

  load(saveData: SaveData): void {
    this.loadMetadata(this.achievements, saveData.achievements, "achievements");

    const ach = saveData.ach || {};
    this.badgesUnlocked = ach.badgesUnlocked || false;
    if (ach.badges) {
      this.loadMetadata(this.badges, ach.badges, "badges");
    }
  }

  unlockAll(): void {
    for (const i in this.achievements) {
      this.achievements[i].unlocked = true;
    }
    this.game.msg("All achievements are unlocked");
  }
}

registerClass("classes.managers.AchievementsManager", AchievementsManager);
