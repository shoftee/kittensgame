// Classic-script DOM/environment globals the typed src/ components reach by
// name. Ambient via `declare global` because the React type import makes this
// file a module.
import type * as React from "react";

declare global {
  const md5: (s: string) => string;
  const subscribe: (topic: string, fn: (game: unknown) => void) => unknown;
  const unsubscribe: (handle: unknown) => void;

  const UIUtils: {
    attachTooltip: (
      game: Game,
      container: HTMLElement,
      top?: number,
      left?: number,
      htmlProvider?: () => string,
    ) => void;
  };

  const ButtonModernHelper: {
    getTooltipHTML: (controller: unknown, model: unknown) => string;
  };

  const EmbassyButtonHelper: {
    getTooltipHTML: (controller: unknown, model: unknown) => string;
  };

  /** React.createElement, re-exposed by src/react.ts for classic call sites. */
  const $r: typeof React.createElement;
}
