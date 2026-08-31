// Classic-script globals the typed src/ modules interact with.
// The game boots as global scripts (config.js, i18n.js, core.js, game.js…);
// these declare the seams the React components touch.

/** i18n lookup, installed by i18n.js. Returns the key when missing. */
declare function $I(key: string, args?: string[]): string;

/** React.createElement, re-exposed by src/react.ts for classic call sites. */
declare function $r(
  type: unknown,
  props?: unknown,
  ...children: unknown[]
): unknown;
