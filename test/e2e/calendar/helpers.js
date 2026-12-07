// Helpers for the calendar UI specs: the top-bar #calendarDiv line,
// the #calendarSign cycle glyph, and the observe button.
function calendarDiv(page) {
  return page.locator("#calendarDiv");
}

function calendarSign(page) {
  return page.locator("#calendarSign");
}

function observeBtn(page) {
  return page.locator("#observeBtn");
}

// The shared #tooltip refreshes its payload on mouseover and every 5 ticks.
// After mutating game state, force the refresh explicitly so assertions see
// the fresh payload without waiting for the tick loop.
function refreshTooltip(page) {
  return page.evaluate(() => {
    game.ui.tooltipUpdateFunc();
  });
}

// Object model of the rendered cycle tooltip: the pinned structure lives
// here, and the specs assert against plain data.
function readCycleTooltip(page) {
  return page.evaluate(() => {
    const root = document.querySelector("#tooltip .button_tooltip");
    if (!root) {
      return null;
    }
    const title = root.querySelector(".cycle-title");
    const model = {
      title: title.textContent,
      titleClass: title.className,
      sections: [],
    };
    let section = null;
    for (const node of root.children) {
      if (node.classList.contains("cycle-effects-title")) {
        section = { title: node.textContent, rows: [] };
        model.sections.push(section);
      } else if (node.classList.contains("cycle-effect-row")) {
        section.rows.push({
          name: node.querySelector(".cycle-effect-name").textContent,
          mod: node.querySelector(".cycle-effect-mod").textContent,
        });
      }
    }
    return model;
  });
}

module.exports = {
  calendarDiv,
  calendarSign,
  observeBtn,
  refreshTooltip,
  readCycleTooltip,
};
