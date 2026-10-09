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
