/**
 * Dual-mode React entry.
 *
 * Exports React + ReactDOM as a module AND installs them on `window` so the
 * classic-script game modules keep resolving the `React` global through the
 * transition.
 */
import * as React from "react";
import * as ReactDOM from "react-dom";
import { createRoot } from "react-dom/client";

// ---- window shims (dual-mode) ----
declare global {
  interface Window {
    React: typeof React;
    ReactDOM: typeof ReactDOM;
    createRoot: typeof createRoot;
    $r: typeof React.createElement;
  }
}

(window as Window).React = React;
(window as Window).ReactDOM = ReactDOM;
(window as Window).createRoot = createRoot;
(window as Window).$r = React.createElement;

export { React, ReactDOM };
export default React;
