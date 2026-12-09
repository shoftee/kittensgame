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
    renderSync: typeof renderSync;
  }
}

(window as Window).React = React;
(window as Window).ReactDOM = ReactDOM;
(window as Window).createRoot = createRoot;
(window as Window).$r = React.createElement;

// Classic code mounts React components and reads the DOM right after, but
// React 18 commits root.render() asynchronously. Force a synchronous commit
// so the classic render contract (DOM is updated when render() returns)
// holds, the way DesktopUI's tooltip root already renders.
export function renderSync(
  root: ReturnType<typeof createRoot>,
  element: React.ReactNode,
): void {
  ReactDOM.flushSync(() => {
    root.render(element);
  });
}

(window as Window).renderSync = renderSync;

export { React, ReactDOM };
export default React;
