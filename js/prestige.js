// @ts-check
class PrestigeManager extends com.nuclearunicorn.core.TabManager {
  constructor(game) {
    super();

    /** @type {GamePage} */
    this.game = game;
    this.hideResearched = false;

    this.perks = PrestigeData.createPerks();

    this.registerMeta("research", this.perks, null);
    this.setEffectsCachedExisting();
  }

  resetState() {
    for (let i = 0; i < this.perks.length; i++) {
      const perk = this.perks[i];
      perk.unlocked = perk.defaultUnlocked || false;
      perk.researched = false;
    }
    this.hideResearched = false;
  }

  save(saveData) {
    saveData.prestige = {
      perks: this.filterMetadata(this.perks, [
        "name",
        "unlocked",
        "researched",
      ]),
      hideResearched: this.hideResearched,
    };
  }

  load(saveData) {
    if (!saveData.prestige) {
      return;
    }

    this.loadMetadata(this.perks, saveData.prestige.perks, "perks");

    for (let i = 0; i < this.perks.length; i++) {
      const perk = this.perks[i];
      if (perk.researched) {
        this.game.unlock(perk.unlocks);
      }
    }

    this.hideResearched = saveData.prestige.hideResearched || false;
  }

  update() {}

  getPerk(name) {
    return this.getMeta(name, this.perks);
  }

  getSpentParagon() {
    let paragon = 0;
    for (let i = 0; i < this.perks.length; i++) {
      const perk = this.perks[i];
      if (perk.researched) {
        paragon += perk.paragon || 0;
      }
    }
    return paragon;
  }

  getParagonRatio() {
    return 1.0 + this.game.getEffect("paragonRatio");
  }

  getBurnedParagonRatio() {
    return this.game.getUnlimitedDR(
      this.game.resPool.get("burnedParagon").value,
      500,
    );
  }

  getParagonProductionRatio() {
    const paragonRatio = this.getParagonRatio();

    let productionRatioParagon =
      this.game.resPool.get("paragon").value * 0.01 * paragonRatio;
    productionRatioParagon = this.game.getLimitedDR(
      productionRatioParagon,
      2 * paragonRatio,
    );

    const ratio = this.game.calendar.darkFutureYears() >= 0 ? 4 : 1;
    let productionRatioBurnedParagon =
      this.game.resPool.get("burnedParagon").value * 0.01 * paragonRatio;
    productionRatioBurnedParagon = this.game.getLimitedDR(
      productionRatioBurnedParagon,
      ratio * paragonRatio,
    );

    return productionRatioParagon + productionRatioBurnedParagon;
  }

  getParagonStorageRatio() {
    const paragonRatio = this.getParagonRatio();
    let storageRatio =
      (this.game.resPool.get("paragon").value / 1000) * paragonRatio; //every 100 paragon will give a 10% bonus to the storage capacity
    if (this.game.calendar.darkFutureYears() >= 0) {
      storageRatio +=
        (this.game.resPool.get("burnedParagon").value / 500) * paragonRatio;
    } else {
      storageRatio +=
        (this.game.resPool.get("burnedParagon").value / 2000) * paragonRatio;
    }
    return storageRatio;
  }

  /**
   * Marginal bonuses (as fractions, e.g. 0.1 == +10%) that a reset's prestige points would add on top of the current totals.
   * Storage scales linearly with paragon, but production is diminishing, so the gain must be the delta of the curve.
   */
  getResetBonusBreakdown(extraParagon, extraKarma) {
    const paragonRatio = this.getParagonRatio();
    const paragon = this.game.resPool.get("paragon").value;

    const prodCur = this.game.getLimitedDR(
      paragon * 0.01 * paragonRatio,
      2 * paragonRatio,
    );
    const prodNew = this.game.getLimitedDR(
      (paragon + extraParagon) * 0.01 * paragonRatio,
      2 * paragonRatio,
    );

    return {
      happiness: extraKarma / 100, //+1% happiness per karma point
      storage: (extraParagon / 1000) * paragonRatio,
      production: prodNew - prodCur,
    };
  }

  unlockAll() {
    for (const i in this.perks) {
      this.perks[i].unlocked = true;
    }
    this.game.msg("All meta upgrades are unlocked!");
  }
}

registerClass("classes.managers.PrestigeManager", PrestigeManager);
