// Classic-script DOM/environment globals the typed src/ components reach by
// name. Ambient via `declare global` because the React type import makes this
// file a module.
import type * as React from "react";

declare global {
  const md5: (s: string) => string;
  const subscribe: (topic: string, fn: (game: unknown) => void) => unknown;
  const unsubscribe: (handle: unknown) => void;

  /** React.createElement, re-exposed by src/react.ts for classic call sites. */
  declare var $r: typeof React.createElement;
}
