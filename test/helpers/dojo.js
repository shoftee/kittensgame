// Shared helpers for unit-testing dojo-declared classes.
import { dojo } from "./namespaces";

// Resolves a dotted path against the bootloader globals and asserts the
// class is registered there with a matching declaredClass.
export function expectRegistered(dottedPath) {
  const ctor = dottedPath
    .split(".")
    .reduce((ns, part) => ns?.[part], globalThis);

  expect(ctor).toBeDefined();
  expect(ctor.prototype.declaredClass).toBe(dottedPath);
}

// Minimal Deferred stand-in for controllers that build confirm dialogs via
// `new dojo.Deferred()` and resolve them with `callback()`. Returns a restore
// function.
export function stubDojoDeferred() {
  const original = dojo.Deferred;
  dojo.Deferred = class {
    constructor() {
      this.value = null;
    }
    callback(value) {
      this.value = value;
    }
  };
  return () => {
    if (original === undefined) {
      delete dojo.Deferred;
    } else {
      dojo.Deferred = original;
    }
  };
}

// Minimal DOM stand-in for dojo.create, which the jest dojo mock lacks.
// Returns a restore function.
export function stubDojoCreate() {
  const original = dojo.create;
  dojo.create = (tag, attrs = {}, parent) => {
    const el = document.createElement(tag);
    if (attrs) {
      Object.entries(attrs).forEach(([key, value]) => {
        if (key === "className") {
          el.className = value;
        } else if (key === "innerHTML") {
          el.innerHTML = value;
        } else if (key === "style" && typeof value === "string") {
          el.style.cssText = value;
        } else if (key === "style" && value && typeof value === "object") {
          Object.entries(value).forEach(([prop, propValue]) => {
            el.style[prop] = propValue;
          });
        } else if (
          (key === "checked" || key === "disabled" || key === "selected") &&
          typeof value === "boolean"
        ) {
          // Boolean element state must land on the property: setAttribute
          //("checked", false) still renders the box checked.
          el[key] = value;
        } else {
          el.setAttribute(key, value);
        }
      });
    }
    if (parent) {
      parent.appendChild(el);
    }
    return el;
  };
  return () => {
    if (original === undefined) {
      delete dojo.create;
    } else {
      dojo.create = original;
    }
  };
}

// Minimal stub for dojo.style (get/set). Returns a restore function.
export function stubDojoStyle() {
  const original = dojo.style;
  dojo.style = jest.fn((el, prop, value) => {
    if (value !== undefined) {
      el.style[prop] = value;
    }
    return el.style[prop];
  });
  return () => {
    if (original === undefined) {
      delete dojo.style;
    } else {
      dojo.style = original;
    }
  };
}

// Minimal stub for dojo.addClass/dojo.removeClass/dojo.hasClass. Returns a
// restore function.
export function stubDojoClasses() {
  const originalAdd = dojo.addClass;
  const originalRemove = dojo.removeClass;
  const originalHas = dojo.hasClass;
  const originalToggle = dojo.toggleClass;
  dojo.addClass = jest.fn((el, cls) => {
    if (el && el.classList) {
      el.classList.add(cls);
    }
  });
  dojo.removeClass = jest.fn((el, cls) => {
    if (el && el.classList) {
      el.classList.remove(cls);
    }
  });
  dojo.hasClass = jest.fn((el, cls) =>
    Boolean(el && el.classList && el.classList.contains(cls)),
  );
  dojo.toggleClass = jest.fn((el, cls, condition) => {
    if (!el || !el.classList) {
      return;
    }
    if (condition === undefined) {
      el.classList.toggle(cls);
    } else {
      el.classList.toggle(cls, Boolean(condition));
    }
  });
  return () => {
    if (originalAdd === undefined) {
      delete dojo.addClass;
    } else {
      dojo.addClass = originalAdd;
    }
    if (originalRemove === undefined) {
      delete dojo.removeClass;
    } else {
      dojo.removeClass = originalRemove;
    }
    if (originalHas === undefined) {
      delete dojo.hasClass;
    } else {
      dojo.hasClass = originalHas;
    }
    if (originalToggle === undefined) {
      delete dojo.toggleClass;
    } else {
      dojo.toggleClass = originalToggle;
    }
  };
}

// Stub dojo.partial (used by ButtonModern controller). Returns a restore function.
export function stubDojoPartial() {
  const original = dojo.partial;
  dojo.partial = jest.fn(function (fn, ...boundArgs) {
    // Must be a regular function so `this` inside resolves to the connect
    // context at call time (matches dojo.partial semantics):
    return function (...args) {
      return fn.apply(this, [...boundArgs, ...args]);
    };
  });
  return () => {
    if (original === undefined) {
      delete dojo.partial;
    } else {
      dojo.partial = original;
    }
  };
}

// Stub dojo.destroy. Returns a restore function.
export function stubDojoDestroy() {
  const original = dojo.destroy;
  dojo.destroy = jest.fn((el) => {
    if (el && el.parentNode) {
      el.parentNode.removeChild(el);
    }
  });
  return () => {
    if (original === undefined) {
      delete dojo.destroy;
    } else {
      dojo.destroy = original;
    }
  };
}

// Stub dojo.attr (get/set). Returns a restore function.
export function stubDojoAttr() {
  const original = dojo.attr;
  dojo.attr = jest.fn((el, prop, value) => {
    if (value !== undefined) {
      if (prop === "innerHTML") {
        el.innerHTML = value;
      } else {
        el.setAttribute(prop, value);
      }
    }
    if (prop === "innerHTML") {
      return el.innerHTML;
    }
    return el.getAttribute(prop);
  });
  return () => {
    if (original === undefined) {
      delete dojo.attr;
    } else {
      dojo.attr = original;
    }
  };
}

// Stub dojo.empty. Returns a restore function.
export function stubDojoEmpty() {
  const original = dojo.empty;
  dojo.empty = jest.fn((el) => {
    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }
  });
  return () => {
    if (original === undefined) {
      delete dojo.empty;
    } else {
      dojo.empty = original;
    }
  };
}

// Stub dojo.place (append a node into a parent). Returns a restore function.
export function stubDojoPlace() {
  const original = dojo.place;
  dojo.place = jest.fn((el, parent) => {
    if (el && parent) {
      parent.appendChild(el);
    }
    return el;
  });
  return () => {
    if (original === undefined) {
      delete dojo.place;
    } else {
      dojo.place = original;
    }
  };
}

// Stub dojo.connect. Returns a restore function.
export function stubDojoConnect() {
  const original = dojo.connect;
  dojo.connect = jest.fn((obj, event, context, callback) => {
    // Simulate the connection by attaching an event listener. dojo.connect
    // accepts the handler as a function or as a string method name on the
    // context (e.g. dojo.connect(node, "onclick", this, "onClick")).
    let handler = callback;
    if (typeof handler === "string" && context) {
      handler = context[handler];
    }
    if (obj && obj.addEventListener && typeof handler === "function") {
      obj.addEventListener(event.replace("on", ""), handler.bind(context));
    }
    return { remove: () => {} };
  });
  return () => {
    if (original === undefined) {
      delete dojo.connect;
    } else {
      dojo.connect = original;
    }
  };
}

// Install a set of dojo stubs (by name: "create", "classes", "style",
// "partial", "destroy", "attr", "empty", "connect") and return a single
// restore() to call in afterEach, collapsing the per-stub restore boilerplate.
export function installDojoStubs(...names) {
  const STUBS = {
    create: stubDojoCreate,
    classes: stubDojoClasses,
    style: stubDojoStyle,
    partial: stubDojoPartial,
    destroy: stubDojoDestroy,
    attr: stubDojoAttr,
    empty: stubDojoEmpty,
    place: stubDojoPlace,
    connect: stubDojoConnect,
  };
  // Duplicate names are collapsed so a stub is installed only once.
  const restores = [...new Set(names)].map((name) => {
    if (!STUBS[name]) {
      throw new Error(`Unknown dojo stub: "${name}"`);
    }
    return STUBS[name]();
  });
  return () => {
    restores.forEach((restore) => restore());
  };
}
