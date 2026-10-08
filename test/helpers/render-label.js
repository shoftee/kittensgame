const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

// The markup a button label renders to, for asserting on it. Button labels are
// React nodes (ButtonModel#name), so tests that care about the rendered result
// stringify it the way the browser would. Fragments are transparent and arrays
// are concatenated, matching what the browser ends up displaying.
function renderLabel(node) {
  if (node === null || node === undefined || typeof node === "boolean") {
    return "";
  }
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(renderLabel).join("");
  }
  if (node.type === React.Fragment) {
    return renderLabel(node.props.children);
  }
  return renderToStaticMarkup(node);
}

module.exports = { renderLabel };
