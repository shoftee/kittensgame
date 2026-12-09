// Tiny pub/sub bus backed by mitt (lib/mitt.js). Mirrors the subscribe/
// publish/unsubscribe API: subscribe returns a handle for unsubscribe.
const bus = mitt();

interface BusHandle {
  topic: string;
  handler: (payload: unknown) => void;
}

export function subscribe<T = unknown>(
  topic: string,
  fn: (payload: T) => void,
): BusHandle {
  const handler = (payload: unknown) => fn(payload as T);
  bus.on(topic, handler);
  return { topic, handler };
}

export function unsubscribe(handle: unknown) {
  if (handle) {
    const { topic, handler } = handle as BusHandle;
    bus.off(topic, handler);
  }
}

export function publish(topic: string, arg?: unknown) {
  bus.emit(topic, arg);
}

// Registers a class under a dotted global path (com.* / classes.* / mixin.*)
// that classic consumers reach by name. globalThis is window in the browser
// and the jest global (where test/setup.js pre-creates the com/classes/mixin
// roots), so missing path segments are created lazily in both runtimes.
export function registerClass(
  className: string,
  cls: { prototype: { declaredClass?: string } },
) {
  const parts = className.split(".");
  let obj = globalThis as unknown as Record<string, Record<string, unknown>>;
  for (let i = 0; i < parts.length - 1; i++) {
    obj = (obj[parts[i]] || (obj[parts[i]] = {})) as typeof obj;
  }
  obj[parts[parts.length - 1]] = cls as unknown as Record<string, unknown>;
  cls.prototype.declaredClass = className;
}

window.bus = bus;
window.subscribe = subscribe;
window.unsubscribe = unsubscribe;
window.publish = publish;
globalThis.registerClass = registerClass;

// Storage indirection. Not a browser-compat shim: Preview.detachStorage
// (src/game/Preview.ts) repoints this at a detached in-memory object so a
// read-only save preview never touches the player's real save.
globalThis.LCstorage = window.localStorage;
