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

dojo.declare(
  "classes.ui.RorshachWgt",
  [mixin.IChildrenAware, mixin.IGameAware],
  {
    constructor: function (game) {},

    render: function (container) {
      var div = dojo.create("div", null, container);
      var factionDashboard = dojo.create("span", {}, div);

      this.factionDashboard = factionDashboard;
    },

    update: function () {
      /*var msg = "Faction: " + (this.game.void.faction || "N/A") + "<br>";
        msg += "GUID: " + this.game.telemetry.guid + "<br>";*/

      var msg = "";

      this.factionDashboard.innerHTML = msg;
    },
  },
);
