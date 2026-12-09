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

window.bus = bus;
window.subscribe = subscribe;
window.unsubscribe = unsubscribe;
window.publish = publish;

// Storage indirection. Not a browser-compat shim: Preview.detachStorage
// (src/game/Preview.ts) repoints this at a detached in-memory object so a
// read-only save preview never touches the player's real save.
globalThis.LCstorage = window.localStorage;
