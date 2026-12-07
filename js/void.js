// @ts-check
class VoidManager extends com.nuclearunicorn.core.TabManager {
  constructor(game) {
    super();

    /** @type {GamePage} */
    this.game = game;
    this.faction = null;
    this.voidUpgrades = [
      {
        name: "spaceCathedral",
        label: $I("void.spaceCathedral.label"),
        description: $I("void.spaceCathedral.desc"),
        prices: [{ name: "relic", val: 1 }],
        researched: false,
      },
    ];
    this.registerMeta("stackable", this.voidUpgrades, null);
  }

  save(saveData) {
    saveData.void = {
      vu: this.filterMetadata(this.voidUpgrades, [
        "name",
        "val",
        "on",
        "unlocked",
      ]),
      faction: this.faction,
    };
  }

  load(saveData) {
    if (!saveData.void) {
      return;
    }

    this.faction = saveData.void.faction || null;
  }

  update() {}

  resetState() {}

  getVU(name) {
    return this.getMeta(name, this.voidUpgrades);
  }
}

registerClass("classes.managers.VoidManager", VoidManager);

/*dojo.declare("classes.ui.space.VoidBuildingController", com.nuclearunicorn.game.ui.PlanetBuildingBtnController, {
	updateVisible: function(model){
		var meta = model.metadata;
		if (this.game.calendar.day < 0){
			model.visible = meta.unlocked;
		} else {
			model.visible = false;
		}
	}
});*/

// IGameAware absorbed: JS classes cannot extend two bases, and the game
// reference arrives via setGame from the tab wiring.
class WRorshach extends mixin.IChildrenAware {
  /** @type {GamePage} */
  game = null;

  factionDashboard = null;

  constructor() {
    super();
  }

  /** @param {GamePage} game */
  setGame(game) {
    this.game = game;
  }

  render(container) {
    const div = dojo.create("div", null, container);
    const factionDashboard = dojo.create("span", {}, div);

    this.factionDashboard = factionDashboard;
  }

  update() {
    /*var msg = "Faction: " + (this.game.void.faction || "N/A") + "<br>";
      msg += "GUID: " + this.game.telemetry.guid + "<br>";*/

    const msg = "";

    this.factionDashboard.innerHTML = msg;
  }
}

registerClass("classes.ui.WRorshach", WRorshach);
