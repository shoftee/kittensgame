/**
 * Dual-mode React entry.
 *
 * Exports React + ReactDOM as a module AND installs them on `window` so the
 * classic-script game modules keep resolving the `React` global through the
 * transition. In React 0.13 `React.render`/`unmountComponentAtNode`/
 * `findDOMNode` lived on `React`; in 18 they are legacy `ReactDOM` calls, so
 * the shim re-exposes them on `React` to keep the classic mount code working.
 * `React.createClass` (removed in 16+) is restored via the official
 * `create-react-class` polyfill until each component is migrated to a
 * function component.
 */
import * as React from "react";
import * as ReactDOM from "react-dom";
import { createRoot } from "react-dom/client";
import createClass from "create-react-class";

// ---- window shims (dual-mode) ----
declare global {
  interface Window {
    React: typeof React;
    ReactDOM: typeof ReactDOM;
    createRoot: typeof createRoot;
    $r: typeof React.createElement;
  }
}

const ReactWithLegacy = Object.assign(React, {
  createClass,
  render: ReactDOM.render,
  unmountComponentAtNode: ReactDOM.unmountComponentAtNode,
  findDOMNode: ReactDOM.findDOMNode,
});

(window as Window).React = ReactWithLegacy;
(window as Window).ReactDOM = ReactDOM;
(window as Window).createRoot = createRoot;
(window as Window).$r = React.createElement;

export { React, ReactDOM };
export default React;
