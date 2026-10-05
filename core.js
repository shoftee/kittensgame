// @ts-check
/**
 * Workaround for IE9 local storage :V
 *
 * This fix is intended for IE in general and especially for IE9,
 * where localStorage is defined as system variable.
 *
 */

window.LCstorage = window.localStorage;
if (document.all && !window.localStorage) {
  window.LCstorage = {};
  window.LCstorage.removeItem = function () {};
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars, no-var
var buyType = "";

/**
 * The result of dojo.declare is captured in a plain global var so the type
 * checker can infer the class shape from the object literal and follow the
 * inheritance chain. dojo.declare still registers the dotted path
 * (com.nuclearunicorn.core.Control) exactly as before.
 */
var Control = dojo.declare("com.nuclearunicorn.core.Control", null, {
  //Base control class. Must be a superclass for all game components.
});

/**
 * core.js - a collection of base classes shared among all components of the game.
 * UI controls go there.
 *
 * This should be your starting point to get familiar with the KG codebase. It has the most comments and explanation on some of KG's idiosincracies.
 * The next file to check is `game.js`
 */

/**
 * A base class for every tab manager component like science, village, bld, etc
 * Ideally every manager should be a subclass of a TabManager. See reference implementation in religion.js
 */
var TabManager = dojo.declare("com.nuclearunicorn.core.TabManager", Control, {
  /**
   * This may not be obvious, but all objects instantiated there will be STATIC and shared among all the instances of the class.
   *
   * Wrong:
   *
   * >>  arrayField: []
   *
   * Correct:
   *
   * >>  arrayField: null,
   * >>
   * >>  constructor: function() { this.arrayField = []; }
   */

  //effectsCachedExisting is a table of the names of every possible effect on each item in this game tab.
  //If an effect somehow isn't in here, the TabManager doesn't know it exists.
  /** @type {Record<string, number>} */
  effectsCachedExisting: null,
  /** @type {{meta: any[], provider?: {getEffect: (item: any, effectName: string) => number}}[]} */
  meta: null,
  /** @type {Record<string, {collapsed: boolean}>} */
  panelData: null,

  //Declared by subclasses; listed here so the base methods that rely on
  //them (updateEffectCached, etc.) are part of the checked contract.
  /** @type {GamePage} the instance type is declared in game.js */
  game: null,
  /** @type {Record<string, number>} */
  effectsBase: null,

  /**
   * Constructors are INHERITED automatically and CHAINED in the class hierarchy
   */
  constructor: function () {
    this.effectsCachedExisting = {};
    this.meta = [];
    this.panelData = {};
  },

  /**
   * Methods however are NOT. Use this.inherited(arguments) to call a base method;
   */

  registerPanel: function (id, panel) {
    if (!this.panelData[id]) {
      this.panelData[id] = {
        collapsed: panel.collapsed,
      };
    }
    panel.collapsed = this.panelData[id].collapsed;
    dojo.connect(panel, "onToggle", this, function (collapsed) {
      this.panelData[id].collapsed = collapsed;
    });
  },

  /**
   * @param meta	- metadata set (e.g. buildings list, upgrades list, etc)
   * @param provider - any object having getEffect(metaElem, effectName) method
   */
  registerMeta: function (type, meta, provider) {
    if (!type) {
      this.meta.push({ meta: meta, provider: provider });
    } else if (type == "research") {
      this.meta.push({
        meta: meta,
        provider: {
          getEffect: function (item, effect) {
            return item.researched && item.effects ? item.effects[effect] : 0;
          },
        },
      });
    } else if (type == "stackable") {
      this.meta.push({
        meta: meta,
        provider: {
          getEffect: function (item, effect) {
            return item.effects ? item.effects[effect] * item.on : 0;
          },
        },
      });
    }
  },

  /*
		TODO: do we need this? can this be simplified?
	*/
  setEffectsCachedExisting: function () {
    // Set effectsCachedExisting based on meta
    for (var a = 0; a < this.meta.length; a++) {
      if (this.meta[a].meta) {
        for (var i = 0; i < this.meta[a].meta.length; i++) {
          for (var effect in this.meta[a].meta[i].effects) {
            this.effectsCachedExisting[effect] = 0;
          }
        }
      }
    }
    // Set effectsCachedExisting based on effectsBase
    if (typeof this.effectsBase == "object") {
      for (var effect in this.effectsBase) {
        this.effectsCachedExisting[effect] = 0;
      }
    }
  },

  updateEffectCached: function () {
    var effectsBase = this.effectsBase;
    if (effectsBase) {
      effectsBase = this.game.resPool.addBarnWarehouseRatio(effectsBase);
    }

    //Initialize effectsCachedExisting to effectsBase
    for (var name in this.effectsCachedExisting) {
      this.effectsCachedExisting[name] =
        effectsBase && effectsBase[name] ? effectsBase[name] : 0;
    }

    for (var i = 0; i < this.meta.length; i++) {
      //This will collect all meta effects into effectsCachedExisting
      //We're just using it as a temporary holding area
      this.updateMetaEffectCached(this.meta[i]);
    }

    var globalEffects = this.game.globalEffectsCached;
    for (var name in this.effectsCachedExisting) {
      var effect = this.effectsCachedExisting[name];
      this.effectsCachedExisting[name] = 0; //zero it out after using it

      // Previously, catnip demand (or other buildings that both affect the same resource)
      // could have theoretically had more than 100% reduction because they diminished separately,
      // this takes the total effect and diminishes it as a whole.
      if (this._hasLimitedDiminishingReturn(name) && effect !== 0) {
        effect = this.game.getLimitedDR(effect, 1);
      }

      // Add effect in globalEffectsCached, in addition of other managers
      globalEffects[name] =
        typeof globalEffects[name] == "number"
          ? globalEffects[name] + effect
          : effect;
    }
  },

  updateMetaEffectCached: function (metadata) {
    //The object named "metadata" is a group of items from a panel in a tab in the game.
    //For example, all Bonfire buildings, or all Order of the Sun upgrades, or all policies.
    for (var i = 0; i < metadata.meta.length; i++) {
      var meta = metadata.meta[i];
      meta.totalEffectsCached = {};
      //The object named "meta" is an individual item in the game.

      //Every provider ultimately reads the value out of the item's own effects,
      //so an effect the item does not define can only ever come back as 0.
      //Looping over the item's effects instead of every effect name the manager
      //knows about skips ~98% of the calls for an identical result.
      var effects = meta.effects;
      if (meta.stages) {
        //stageable buildings swap their effects out with the active stage
        var stage = meta.stages[meta.stage || 0];
        if (stage && stage.effects) {
          effects = stage.effects;
        }
      }

      //Populate totalEffectsCached by looping through the effects this item has
      for (var effectName in effects) {
        //effects not registered on the manager were skipped before, keep skipping them
        if (!(effectName in this.effectsCachedExisting)) {
          continue;
        }
        var effect;
        if (metadata.provider) {
          effect = metadata.provider.getEffect(meta, effectName) || 0;
        } else {
          effect = effects[effectName] || 0;
        }
        if (effect != 0) {
          //ONLY create the entry if it matters
          meta.totalEffectsCached[effectName] = effect;
          //Hack to reduce number of nested loops:
          // temporarily collect the values in effectsCachedExisting.
          this.effectsCachedExisting[effectName] += effect;
        }
      }
    }
  },

  _hasLimitedDiminishingReturn: function (name) {
    return (
      name == "catnipDemandRatio" ||
      name == "fursDemandRatio" ||
      name == "ivoryDemandRatio" ||
      name == "spiceDemandRatio" ||
      name == "unhappinessRatio"
    );
  },

  /**
   * Returns a cached combined value of effect of all managers, for effect existing in the manager
   * Will calculate effect value of the manager if the value of effect of all managers is not yet implemented (launch of the game)
   */
  /*
	getEffect: function(name){
		// Search only if effect exists in the manager
		if (typeof(this.effectsCachedExisting[name]) == "undefined"){
			return 0;
		}
		// Search only if effect is not yet in the globalEffectsCached
		var cached = this.game.globalEffectsCached[name];
		if (cached != undefined) {
			return cached;
		}

		// Search
		var effect = 0;
		for (var i = 0; i< this.meta.length; i++){
			var effectMeta = this.getMetaEffect(name, this.meta[i]);
			effect += effectMeta;
		}
		return effect;
	},
*/
  /**
   * Returns an effect from a generic array of effects like gamePage.bld.buildingsData
   * Replacement for getEffect() method
   */
  getMetaEffect: function (name, metadata) {
    var totalEffect = 0;
    if (!metadata.meta) {
      return 0;
    }
    for (var i = 0; i < metadata.meta.length; i++) {
      var meta = metadata.meta[i];
      //
      // This is an ugly hack for managers like workshop or science
      // Ideally just a getter handler should be called there returning correct value
      //

      var effect = 0;
      if (meta.totalEffectsCached) {
        effect = meta.totalEffectsCached[name] || 0;
      }
      totalEffect += effect;
    }

    return totalEffect || 0;
  },

  getMeta: function (name, metadata) {
    for (var i = 0; i < metadata.length; i++) {
      var meta = metadata[i];

      if (meta.name == name) {
        return meta;
      }
    }
    console.error("Could not find metadata for", name, "in", metadata);
  },

  /**
   * @param {string} [metaId] A human-readable name for the metadata we're trying to load.
   * 				Optional parameter displayed only in error logging messages.
   * 				Exists for developer convenience purposes.
   */
  loadMetadata: function (meta, saveMeta, metaId) {
    if (!saveMeta) {
      console.trace();
      console.warn(
        "Unable to load metadata table '" + metaId + "', save record is empty",
      );
      return;
    }

    for (var i = 0; i < saveMeta.length; i++) {
      var savedMetaElem = saveMeta[i];

      if (savedMetaElem != null) {
        var elem = this.getMeta(savedMetaElem.name, meta);

        if (!elem) {
          continue;
        }

        for (var fld in savedMetaElem) {
          if (fld == "name") {
            continue;
          }
          if (!elem.hasOwnProperty(fld)) {
            console.warn("Can't find elem." + fld + " in", elem);
          }
          if (savedMetaElem[fld] !== undefined) {
            if (
              savedMetaElem[fld] != null &&
              typeof savedMetaElem[fld] == "object"
            ) {
              this.loadMetadata(
                elem[fld],
                savedMetaElem[fld],
                metaId + "." + fld,
              );
            } else {
              elem[fld] = savedMetaElem[fld];
            }
          }
        }
      }
    }
  },

  /**
   *
   * @param {*} meta
   * @param {*} fields
   * @param {*} replacer - function(key, value)
   * If returns undefined, metadata field will not be serialized
   * @returns
   */
  filterMetadata: function (meta, fields, replacer) {
    var filtered = [];
    for (var i = 0; i < meta.length; i++) {
      var clone = {};

      for (var j = 0; j < fields.length; j++) {
        var fld = fields[j];
        /*if (!meta[i].hasOwnProperty(fld)){
					console.warn("Can't find elem." + fld + " in", meta[i]);
				}*/

        var value = meta[i][fld];
        if (replacer) {
          value = replacer(fld, meta[i][fld]);
        } else {
          value = meta[i][fld];
        }

        if (value !== undefined) {
          clone[fld] = value;
        }
      }
      filtered.push(clone);
    }
    return filtered;
  },

  //TODO: add saveMetadata

  /**
   * TODO: this logic is very confusing. Ideally the only place devs need to change should be building metadata.
   */
  resetStateStackable: function (bld) {
    bld.val = 0;
    bld.on = 0;
    if (bld.noStackable == "undefined") {
      bld.noStackable = false;
    }
    if (bld.isAutomationEnabled != undefined) {
      bld.isAutomationEnabled = null;
    }

    // Automatic settings of togglable

    if (bld.lackResConvert != undefined) {
      // Exceptions (when convertion is caused by an upgrade)
      bld.togglable = true;
    }

    for (var effect in bld.effects) {
      if (
        effect == "energyConsumption" ||
        effect == "magnetoRatio" ||
        effect == "productionRatio"
      ) {
        // Exceptions (when energyConsumption is caused by an upgrade)
        bld.togglable =
          bld.name == "oilWell" ||
          bld.name == "biolab" ||
          bld.name == "chronosphere" ||
          bld.name == "aiCore"
            ? false
            : true;
      }
    }
  },

  resetStateResearch: function () {
    //TODO
  },
});

/**
 * Simple class from a right-sided console in the game UI
 *
 * TODO: all ui logic should be completely detached. Ideally game.msg should just post ("/msg") topic.
 */
class Console {
  // The shared filter catalog every Console instance clones its state from.
  static filters = {
    astronomicalEvent: {
      title: $I("console.filter.astronomicalEvent"),
      enabled: true,
      unlocked: false,
    },
    hunt: {
      title: $I("console.filter.hunt"),
      enabled: true,
      unlocked: false,
    },
    trade: {
      title: $I("console.filter.trade"),
      enabled: true,
      unlocked: false,
    },
    craft: {
      title: $I("console.filter.craft"),
      enabled: true,
      unlocked: false,
    },
    workshopAutomation: {
      title: $I("console.filter.workshopAutomation"),
      enabled: true,
      unlocked: false,
    },
    meteor: {
      title: $I("console.filter.meteor"),
      enabled: true,
      unlocked: false,
    },
    ivoryMeteor: {
      title: $I("console.filter.ivoryMeteor"),
      enabled: true,
      unlocked: false,
    },
    unicornRift: {
      title: $I("console.filter.unicornRift"),
      enabled: true,
      unlocked: false,
    },
    unicornSacrifice: {
      title: $I("console.filter.unicornSacrifice"),
      enabled: true,
      unlocked: false,
    },
    alicornRift: {
      title: $I("console.filter.alicornRift"),
      enabled: true,
      unlocked: false,
    },
    alicornSacrifice: {
      title: $I("console.filter.alicornSacrifice"),
      enabled: true,
      unlocked: false,
    },
    alicornCorruption: {
      title: $I("console.filter.alicornCorruption"),
      enabled: true,
      unlocked: false,
    },
    tcShatter: {
      title: $I("console.filter.tcShatter"),
      enabled: true,
      unlocked: false,
    },
    tcRefine: {
      title: $I("console.filter.tcRefine"),
      enabled: true,
      unlocked: false,
    },
    faith: {
      title: $I("console.filter.faith"),
      enabled: true,
      unlocked: false,
    },
    elders: {
      title: $I("console.filter.elders"),
      enabled: true,
      unlocked: false,
    },
    blackcoin: {
      title: $I("console.filter.blackcoin"),
      enabled: true,
      unlocked: false,
    },
    festival: {
      title: $I("console.filter.festival"),
      enabled: true,
      unlocked: false,
    },
    undo: {
      title: $I("console.filter.undo"),
      enabled: true,
      unlocked: false,
    },
    explore: {
      title: $I("console.filter.explore"),
      enabled: true,
      unlocked: false,
    },
    combat: {
      title: $I("console.filter.combat"),
      enabled: true,
      unlocked: false,
    },
  };

  messages = null;
  maxMessages = 40;
  messageIdCounter = 0;

  ui = null;
  /** @type {GamePage} */
  game = null;
  /** @type {Record<string, {title: string, enabled: boolean, unlocked: boolean, defaultUnlocked?: boolean}>} */
  filters = null;

  constructor(game) {
    this.game = game;
    this.messages = [];
    this.filters = dojo.clone(Console.filters);
  }

  /**
   * Prints message in the console. Returns a DOM node for the last created message
   */
  msg(message, type, tag, noBullet) {
    if (tag && this.filters[tag]) {
      const filter = this.filters[tag];

      if (!filter.unlocked) {
        filter.unlocked = true;
        this.ui.renderFilters();
      } else if (!filter.enabled) {
        return;
      }
    }

    const hasCalendarTech = this.game.science.get("calendar").researched;

    const logmsg = {
      text: message,
      type: type,
      tag: tag,
      noBullet: noBullet,
      id: "consoleMessage_" + this.messageIdCounter++,
      hasCalendarTech: hasCalendarTech,
      year: hasCalendarTech ? this.game.calendar.year.toLocaleString() : null,
      seasonTitle: hasCalendarTech
        ? this.game.calendar.getCurSeasonTitle()
        : null,
      seasonTitleShorten: hasCalendarTech
        ? this.game.calendar.getCurSeasonTitleShorten()
        : null,
    };
    this.messages.push(logmsg);

    if (this.messages.length > this.maxMessages) {
      this.messages.shift();
    }

    this.ui.renderConsoleLog();

    this.ui.notifyLogEvent(logmsg);

    return logmsg;
  }

  clear() {
    this.messages = [];
    this.ui.renderConsoleLog();
  }

  // Sets a single filter to be not unlocked anymore
  lockFilter(filterName) {
    const filter = this.filters[filterName];
    if (filter) {
      filter.unlocked = false;
      this.ui.renderFilters();
    } else {
      console.error("Error: Invalid filter name passed to lockFilter.");
    }
  }

  resetState() {
    for (const fId in this.filters) {
      const filter = this.filters[fId];
      filter.unlocked = filter.defaultUnlocked || false;
      filter.enabled = true;
    }
    // TODO: find usage and call ui.renderFilters
    this.ui.renderFilters();
  }

  save(saveData) {
    const saveFilters = {};
    for (const fId in this.filters) {
      const filter = this.filters[fId];
      saveFilters[fId] = { unlocked: filter.unlocked, enabled: filter.enabled };
    }

    saveData.console = {
      filters: saveFilters,
    };
  }

  load(saveData) {
    if (saveData.console && saveData.console.filters) {
      for (const fId in saveData.console.filters) {
        const savedFilter = saveData.console.filters[fId];

        if (this.filters[fId]) {
          this.filters[fId].unlocked = savedFilter.unlocked;
          this.filters[fId].enabled = savedFilter.enabled;
        }
      }
    }
  }
}

registerClass("com.nuclearunicorn.game.log.Console", Console);

class Spacer {
  constructor(title) {
    this.title = title;
  }

  render(container) {
    dojo.create(
      "div",
      { innerHTML: this.title, className: "spacer" },
      container,
    );
  }

  update() {}
}

registerClass("com.nuclearunicorn.game.ui.Spacer", Spacer);

dojo.declare("com.nuclearunicorn.game.ui.ContentRowRenderer", null, {
  twoRows: false, //by default every tab/panel has one row only

  leftRow: null,
  rightRow: null,
  /** @type {HTMLElement} */
  content: null,

  initRenderer: function (content) {
    this.content = content;

    if (this.twoRows) {
      var table = dojo.create(
        "table",
        {
          cellpadding: "0",
          cellspacing: "0",
          style: { width: "100%" },
        },
        content,
      );
      var tr = dojo.create("tr", {}, table);
      this.leftRow = dojo.create("td", { style: { verticalAlign: "top" } }, tr);
      this.rightRow = dojo.create(
        "td",
        { style: { verticalAlign: "top" } },
        tr,
      );
    }
  },

  /**
   * Get a DOM Node container for an array element with a given index, starting with 0
   */
  getElementContainer: function (id) {
    if (!this.twoRows) {
      return this.content;
    }

    if (id % 2 == 0) {
      return this.leftRow;
    } else {
      return this.rightRow;
    }
  },
});

dojo.declare("mixin.IChildrenAware", null, {
  children: null,

  constructor: function () {
    this.children = [];
  },

  addChild: function (child) {
    if (!child) {
      throw "Child can't be null";
    }
    this.children.push(child);
  },

  render: function (container) {
    this.children.forEach(function (e, i) {
      e.render(container);
    });
  },

  update: function () {
    this.children.forEach(function (e, i) {
      e.update();
    });
  },
});

/**
 * Collapsible panel for a tab
 */
class Panel extends com.nuclearunicorn.game.ui.ContentRowRenderer {
  /** @type {GamePage} */
  game = null;

  collapsed = false;
  visible = true;
  name = "";

  panelDiv = null;

  //------ collapse ------
  toggle = null;
  contentDiv = null;

  children = [];

  addChild(child) {
    if (!child) {
      throw "Child can't be null";
    }
    this.children.push(child);
  }

  constructor(name, tabManager) {
    super();
    this.name = name;
    if (tabManager) {
      tabManager.registerPanel(name, this);
    }
  }

  render(container) {
    const panel = dojo.create(
      "div",
      {
        className: "panelContainer",
        style: {
          display: this.visible ? "" : "none",
        },
      },
      container,
    );

    this.toggle = dojo.create(
      "div",
      {
        innerHTML: this.collapsed ? "+" : "-",
        tabIndex: 0,
        className: "toggle" + (this.collapsed ? " collapsed" : ""),
        style: {
          float: "right",
        },
      },
      panel,
    );

    this.title = dojo.create(
      "div",
      {
        innerHTML: this.name,
        className: "title",
      },
      panel,
    );

    this.contentDiv = dojo.create(
      "div",
      {
        className: "container",
        style: {
          display: this.collapsed ? "none" : "",
        },
      },
      panel,
    );

    dojo.connect(this.toggle, "onclick", this, function () {
      this.collapse(!this.collapsed);
    });
    dojo.connect(this.toggle, "onkeypress", this, "onKeyPress");

    this.panelDiv = panel;

    /*
     *	Render all children, probably not a best thing from architectual point of view
     */
    for (const child of this.children) {
      child.render(this.contentDiv);
    }

    return this.contentDiv;
  }

  onKeyPress(event) {
    if (event.key == "Enter") {
      this.collapse(!this.collapsed);
    }
  }

  collapse(isCollapsed) {
    this.collapsed = isCollapsed;

    $(this.contentDiv).toggle(!isCollapsed);
    this.toggle.innerHTML = isCollapsed ? "+" : "-";

    this.onToggle(isCollapsed);
    const hasClassCollapsed = dojo.hasClass(this.toggle, "collapsed");
    if (isCollapsed && !hasClassCollapsed) {
      dojo.addClass(this.toggle, "collapsed");
    } else if (!isCollapsed && hasClassCollapsed) {
      dojo.removeClass(this.toggle, "collapsed");
    }
  }

  onToggle(_isCollapsed) {
    //subscribe me!
  }

  setVisible(visible) {
    this.visible = visible;
    if (this.panelDiv) {
      $(this.panelDiv).toggle(visible);
    }
  }

  update() {
    for (const child of this.children) {
      child.update();
    }
  }

  setGame(game) {
    this.game = game;
  }
}

registerClass("com.nuclearunicorn.game.ui.Panel", Panel);

/**
 * Tab
 */
class Tab extends com.nuclearunicorn.game.ui.ContentRowRenderer {
  game = null;

  tabId = null;
  tabName = null;
  domNode = null;
  visible = true;

  children = [];

  addChild(child) {
    if (!child) {
      throw "Child can't be null";
    }
    this.children.push(child);
  }

  constructor(opts, game) {
    super();
    this.tabName = opts.name;
    this.tabId = opts.id;

    this.game = game;
  }

  render(tabContainer) {
    this.children.forEach(function (e, i) {
      e.render(tabContainer);
    });
    this.initRenderer(tabContainer);
  }

  update() {
    this.children.forEach(function (e, i) {
      e.update();
    });
  }

  updateTab() {}
}

registerClass("com.nuclearunicorn.game.ui.tab", Tab);

/**
 * Tooltip utils.
 *
 * {
 * 	x,
 * 	y,
 * 	html
 * }
 */
