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
 * core.js - a collection of base classes shared among all components of the game.
 * UI controls go there.
 *
 * This should be your starting point to get familiar with the KG codebase. It has the most comments and explanation on some of KG's idiosincracies.
 * The next file to check is `game.js`
 */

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

class ContentRowRenderer {
  twoRows = false; //by default every tab/panel has one row only

  leftRow = null;
  rightRow = null;
  /** @type {HTMLElement} */
  content = null;

  initRenderer(content) {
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
  }

  /**
   * Get a DOM Node container for an array element with a given index, starting with 0
   */
  getElementContainer(id) {
    if (!this.twoRows) {
      return this.content;
    }

    if (id % 2 == 0) {
      return this.leftRow;
    } else {
      return this.rightRow;
    }
  }
}

registerClass(
  "com.nuclearunicorn.game.ui.ContentRowRenderer",
  ContentRowRenderer,
);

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
