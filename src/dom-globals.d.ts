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

  /** Settings accepted by $.ajax at the call sites the port uses. */
  interface JQueryAjaxSettings {
    cache?: boolean;
    type?: string;
    dataType?: string;
    data?: unknown;
    xhrFields?: { withCredentials?: boolean };
    url: string;
  }

  /** Error response payload: fail() receives the jqXHR plus a status string. */
  interface JQueryErrorResponse {
    responseText?: string;
  }

  /**
   * jqXHR-compatible promise as returned by $.ajax and the server module's
   * request methods (jQuery 3.6). Every callback slot returns the same
   * object, so done/fail/always/then can chain in any order — modelled as
   * a recursive self-reference. `T` is the payload the done()/then()
   * handlers receive.
   */
  interface JqXhrLike<T = never> {
    done(handler: (value: T) => void): JqXhrLike<T>;
    fail(
      handler: (resp: JQueryErrorResponse, status: string) => void,
    ): JqXhrLike<T>;
    always(handler: () => void): JqXhrLike<T>;
    then(onFulfilled: (value: T) => void): JqXhrLike<T>;
  }

  /** jQuery 3.6 (lib/jQuery.js), typed at the call sites the port uses. */
  const $: {
    ajax<T = never>(settings: JQueryAjaxSettings): JqXhrLike<T>;
  };
}
