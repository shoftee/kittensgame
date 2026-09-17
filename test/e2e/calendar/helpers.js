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

module.exports = { calendarDiv, calendarSign, observeBtn };
