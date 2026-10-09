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
 * Tab
 */
class Tab {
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
    this.tabName = opts.name;
    this.tabId = opts.id;

    this.game = game;
  }

  render(tabContainer) {
    this.children.forEach(function (e, i) {
      e.render(tabContainer);
    });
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
