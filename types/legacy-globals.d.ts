/* eslint-disable no-var */
/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Loose declarations for KG's shared globals, so checked files don't error on
 * names defined elsewhere. Everything starts as `any` and can be tightened
 * later; classes captured in `var X = dojo.declare(...)` need no entry here —
 * plain-script globals are visible across files automatically.
 */

/** Settings accepted by $.ajax at the call sites the port uses. */
interface JQueryAjaxSettings {
  cache?: boolean;
  type?: string;
  dataType?: string;
  data?: unknown;
  xhrFields?: { withCredentials?: boolean };
  url: string;
  success?: (data: any) => void;
}

/** Error response payload: fail() receives the jqXHR plus a status string. */
interface JQueryErrorResponse {
  responseText?: string;
  status: number;
}

/**
 * jqXHR-compatible promise as returned by $.ajax and the server module's
 * request methods (jQuery 3.6). Every callback slot returns the same
 * object, so done/fail/always/then can chain in any order — modelled as
 * a recursive self-reference. `T` is the payload the done()/then()
 * handlers receive.
 */
interface JqXhrLike<T = any> {
  done(handler: (value: T) => void): JqXhrLike<T>;
  fail(
    handler: (resp: JQueryErrorResponse, status: string) => void,
  ): JqXhrLike<T>;
  always(handler: () => void): JqXhrLike<T>;
  then(onFulfilled: (value: T) => void): JqXhrLike<T>;
}

interface JQueryDeferred<T = any> extends JqXhrLike<T> {
  resolve(value?: T): JQueryDeferred<T>;
  reject(): JQueryDeferred<T>;
  promise(): JqXhrLike<T>;
  state(): "pending" | "resolved" | "rejected";
}

/** jQuery 3.6 (lib/jQuery.js), typed at the call sites the port uses. */
declare var $: JQueryGlobal;
declare var jQuery: JQueryGlobal;

interface JQueryGlobal {
  (el: Window | HTMLDocument | HTMLElement): JQueryNode;
  (selector: string, context?: JQueryNode): JQueryNode;
  Deferred<T = any>(): JQueryDeferred<T>;
  ajax<T = any>(settings: JQueryAjaxSettings): JqXhrLike<T>;
  extend<T>(target: T, source: S): T & S;
  extend<T, S>(deep: true, target: T, source: S): T & S;
  getJSON<T = any>(url: string): JqXhrLike<T>;
}

interface JQueryNode {
  /** Selections are array-like; `[0]` is the first matched element. */
  [index: number]: HTMLElement;
  hide(): void;
  show(): void;
  val(): string;
  val(newValue: unknown): void;
  last(): JQueryNode;
  get(index: number): Element;

  attr(key: string, value: any): JQueryNode;
  removeAttr(key: string): void;
  is(selector: string): boolean;
  text(text: string): JQueryNode;
  html(html: string): JQueryNode;
  empty(): JQueryNode;
  css(key: string, value: string): JQueryNode;
  addClass(className: string): JQueryNode;
  removeClass(className?: string): JQueryNode;
  toggleClass(className: string, state: boolean): JQueryNode;
  detach(): JQueryNode;
  appendTo(selector: string): JQueryNode;
  appendTo(selector: JQueryNode): JQueryNode;

  animate<E extends HTMLElement = HTMLElement>(node: E): JQueryNode;
  animate(
    props: Record<string, number | string>,
    duration?: number,
    complete?: () => void,
  ): JQueryNode;

  on(events: string, handler: (e: any) => any): JQueryNode;
  click(handler: (e: MouseEvent) => any): JQueryNode;
  unbind(): JQueryNode;
  select(): JQueryNode;

  toggle(): JQueryNode;
  toggle(display: boolean): JQueryNode;
}

/** i18n */
declare function $I(key: string, args?: unknown[]): string;
declare var i18nLang: import("../src/i18n").Lang;

/** localStorage wrapper (may be a stub object on old IE) */
declare var LCstorage: { [key: string]: any };

/** lz-string (vendored) — save blob compression */
declare var LZString: {
  compressToBase64(input: string): string;
  decompressFromBase64(input: string): string;
  compressToUTF16(input: string): string;
  decompressFromUTF16(input: string): string;
};

/** Legacy namespace trees populated by dojo.declare("com...."/"classes....") */
declare var com: any;
declare var classes: any;
declare var mixin: any;

declare namespace mixin {
  /** Contract for classes that receive the GamePage via setGame(). */
  export interface IGameAware {
    game: GamePage;
    setGame(game: GamePage): void;
  }
}

declare var registerClass: (className: string, cls: any) => void;

/** Ported React components exposed on window by src/components/* (see eslint globals) */
declare var unsafeWindow: any;
declare var $r: typeof React.createElement;
declare var createRoot: typeof import("react-dom/client").createRoot;
declare function renderSync(
  root: ReturnType<typeof createRoot>,
  element: React.ReactNode,
): void;

/** Components already migrated to React.FC */
declare var WApp: any;
declare var WTabBar: any;

/** mitt (vendored, lib/mitt.js) — tiny pub/sub bus */
declare var mitt: <T = any>(
  all?: Map<string, any>,
) => {
  on(type: string, handler: (event: T) => void): void;
  off(type: string, handler?: (event: T) => void): void;
  emit(type: string, event?: T): void;
};

declare const md5: (s: string) => string;
declare const subscribe: <T = unknown>(
  topic: string,
  fn: (arg: T) => void,
) => unknown;
declare const unsubscribe: (handle: unknown) => void;
declare const publish: (topic: string, arg?: any) => void;

interface Window {
  /** New Relic browser agent; absent unless the page was served with it */
  newrelic: any;
  /** KGNet save blob, parked on window by the Server manager */
  saveData: any;
  /** version.json payload, parked on window by the platform bootstrap (index.html / steam main.js) */
  KGVersion?: {
    version: string;
    versionCode: number;
    platform: "web" | "mobile" | "steam";
  };

  /** pub/sub bus (lib/mitt.js) — see core.js */
  bus: any;
  subscribe(topic: string, fn: (payload: any) => void): any;
  unsubscribe(handle: any): void;
  publish(topic: string, arg?: any): void;
}

interface Performance {
  /** Non-standard, Chromium-only heap counters */
  memory?: {
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
  };
}
