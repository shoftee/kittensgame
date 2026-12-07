/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-var */

// Tiny pub/sub bus backed by mitt (lib/mitt.js). Mirrors the subscribe/
// publish/unsubscribe API: subscribe returns a handle for unsubscribe.
const bus = mitt();
var subscribe = (topic, fn) => {
  const handler = (payload) => fn(payload);
  bus.on(topic, handler);
  return { topic, handler };
};
var unsubscribe = (handle) => {
  if (handle) {
    bus.off(handle.topic, handle.handler);
  }
};
var publish = (topic, arg) => bus.emit(topic, arg);
window.bus = bus;
window.subscribe = subscribe;
window.unsubscribe = unsubscribe;
window.publish = publish;

// Storage indirection. Not a browser-compat shim: Preview.detachStorage
// (js/preview.js) repoints this at a detached in-memory object so a read-only
// save preview never touches the player's real save.
window.LCstorage = window.localStorage;

// Registers a class under a dotted global path (com.* / classes.* / mixin.*)
// that classic consumers reach by name. Loaded before any module that calls it
// (config.js etc.). globalThis is window in the browser and the jest global
// (where test/setup.js pre-creates the com/classes/mixin roots), so missing
// path segments are created lazily in both runtimes.
var registerClass = function registerClass(className, cls) {
  const parts = className.split(".");
  let obj = globalThis;
  for (let i = 0; i < parts.length - 1; i++) {
    obj = obj[parts[i]] || (obj[parts[i]] = {});
  }
  obj[parts[parts.length - 1]] = cls;
  cls.prototype.declaredClass = className;
};
// In a classic script the top-level var above lands on window automatically;
// as a CommonJS module (jest) it stays module-scoped, so expose it explicitly.
window.registerClass = registerClass;
