/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Loose declarations for KG's shared globals, so checked files don't error on
 * names defined elsewhere. Everything starts as `any` and can be tightened
 * later; classes captured in `var X = dojo.declare(...)` need no entry here —
 * plain-script globals are visible across files automatically.
 */

/** i18n */
declare function $I(key: string, args?: any[]): string;

/** jQuery (vendored) */
declare var $: any;
declare var jQuery: any;

/** localStorage wrapper (may be a stub object on old IE) */
declare var LCstorage: { [key: string]: any };

/** Legacy namespace trees populated by dojo.declare("com...."/"classes....") */
declare var com: any;
declare var classes: any;
declare var mixin: any;

/** game entry points / misc globals referenced across files */
declare var game: any;
declare var gamePage: any;
declare var $r: any;
declare var React: any;
declare var unsafeWindow: any;

/** lz-string (vendored) — save blob compression */
declare var LZString: {
  compressToBase64(input: string): string;
  decompressFromBase64(input: string): string;
  compressToUTF16(input: string): string;
  decompressFromUTF16(input: string): string;
};

/** mitt (vendored, lib/mitt.js) — tiny pub/sub bus */
declare var mitt: <T = any>(
  all?: Map<string, any>,
) => {
  on(type: string, handler: (event: T) => void): void;
  off(type: string, handler?: (event: T) => void): void;
  emit(type: string, event?: T): void;
};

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
