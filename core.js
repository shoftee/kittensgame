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
