// Classic-script globals the typed src/ components interact with.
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

/** Resource metadata shape as the classic game code mutates it. Structural
 * subset: only the properties the typed components read/render. Expand
 * explicitly when a new component needs more. */
interface GameResource {
  name: string;
  craftable?: boolean;
}

/** Stub of the classic GamePage surface the typed components use. Expand
 * explicitly as components reach into more managers; do not widen to `any`. */
interface Game {
  calendar: {
    day: number;
  };
  ui: {
    zoomUp();
    zoomDown();
  };
  resPool: {
    showHiddenResources: boolean;
  };
  /** Building manager (`game.bld.get(name)`). */
  bld: {
    get(name: string): { on: number; [key: string]: unknown };
  };
}

/** The booted game (implicit global from index.html's initGame). */
declare const game: Game;
declare const gamePage: Game;
