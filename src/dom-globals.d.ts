// Classic-script DOM/environment globals the typed src/ components reach by
// name. Ambient via `declare global` because the React type import makes this
// file a module.
import type * as React from "react";

declare global {
  const md5: (s: string) => string;
  const dojo: {
    byId(id: string): HTMLElement | null;
    empty(node: HTMLElement): void;
    destroy(node?: Node | null): void;
    create(
      tag: string,
      attrs?: Record<string, unknown>,
      parent?: Node | null,
    ): HTMLElement;
    connect(
      node: unknown,
      event: string,
      ctx: unknown,
      fn: (e: Event) => void,
    ): unknown;
    style(node: HTMLElement, prop: string, value: unknown): void;
    declare(...args: unknown[]): unknown;
  };
  const classes: Record<string, unknown>;
  const mixin: Record<string, unknown>;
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

  /** i18n lookup, installed by i18n.js. Returns the key when missing. */
  function $I(key: string, args?: unknown[]): string;

  /** React.createElement, re-exposed by src/react.ts for classic call sites. */
  const $r: typeof React.createElement;
}
