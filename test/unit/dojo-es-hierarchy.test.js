// Architecture guard: no dojo.declare class may inherit from an ES class.
//
// dojo's declare machinery invokes base constructors with f.apply(this, args),
// which throws on ES class constructors. The jest harness works around that by
// SKIPPING ES class bases (an `instanceof` check passes because the prototype
// chain is wired up), so a declare subclass of an ES class constructs "fine"
// but its base constructor body never runs: this.game, this.controllerOpts and
// every other constructor-assigned field are missing. Real dojo would throw
// outright instead. Either way the class is broken at construction time.
//
// Converting a class to ES is therefore only safe once every declare subclass
// is converted first ("bottom-up"). This test fails the moment a non-leaf
// class is converted while any declare subclass remains, even if no behavioral
// test happens to construct the broken combination.
//
// The DECLARE_CLASSES list is the declared class set, maintained by hand. The
// second test keeps it honest: it scans the classic sources for dojo.declare
// calls and fails when the list drifts. After any conversion, delete the
// converted name from the list; the third test tells you if declare
// subclasses remain.
import fs from "fs";
import path from "path";
import { com, classes, mixin } from "@/test/helpers/namespaces";

// Every dojo.declare(...) call currently in the codebase (kept honest by the
// source scan below, which covers core.js, game.js, shims.js and js/*.js).
const DECLARE_CLASSES = [];

function isEsClass(fn) {
  if (typeof fn !== "function") {
    return false;
  }
  // Native classes render as "class Name ..." in Function.prototype.toString.
  return /^class\s/.test(Function.prototype.toString.call(fn));
}

function isDeclareClass(fn) {
  // Own property, not inherited: an ES class extending a still-declare base
  // resolves `fn._meta` through its prototype chain (class __proto__ is the
  // base constructor), and that would false-positive here.
  return (
    typeof fn === "function" &&
    Object.prototype.hasOwnProperty.call(fn, "_meta")
  );
}

// Resolves a dotted path in the com/classes/mixin namespaces.
function resolveClass(dottedName) {
  const parts = dottedName.split(".");
  const rootName = parts[0];
  const root = { com, classes, mixin }[rootName];
  if (!root) {
    return undefined;
  }
  let current = root;
  for (let i = 1; i < parts.length; i++) {
    current =
      current === null || current === undefined ? undefined : current[parts[i]];
  }
  return current;
}

function esBaseOffender(ctor) {
  // Walks dojo base chains (mixins included) looking for ES bases.
  const seen = new Set();
  const stack = [...ctor._meta.bases];
  while (stack.length) {
    const base = stack.pop();
    if (seen.has(base)) {
      continue;
    }
    seen.add(base);
    if (isEsClass(base)) {
      return base;
    }
    if (isDeclareClass(base)) {
      stack.push(...base._meta.bases);
    }
  }
  return null;
}

function declaredClassesInSource() {
  const root = path.join(__dirname, "..", "..");
  const files = [
    "core.js",
    "game.js",
    "shims.js",
    ...fs
      .readdirSync(path.join(root, "js"))
      .filter((f) => f.endsWith(".js"))
      .map((f) => path.join("js", f)),
  ];
  const found = new Set();
  for (const file of files) {
    const src = fs
      .readFileSync(path.join(root, file), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\/\/[^\n]*/g, "");
    for (const match of src.matchAll(/dojo\.declare\(\s*"([^"]+)"/g)) {
      found.add(match[1]);
    }
  }
  return found;
}

describe("dojo/ES class hierarchy invariants", () => {
  it("every listed declare class resolves to a declare class", () => {
    const offenders = [];
    for (const name of DECLARE_CLASSES) {
      const ctor = resolveClass(name);
      if (ctor === undefined) {
        offenders.push(`${name}: not found in the namespaces`);
      } else if (!isDeclareClass(ctor)) {
        offenders.push(
          `${name}: converted to an ES class — remove it from DECLARE_CLASSES`,
        );
      }
    }
    expect(offenders).toEqual([]);
  });

  it("the list is not stale (it matches the declared classes)", () => {
    // Nothing stops a NEW dojo.declare from appearing; it would be missing
    // from the list. Scan the classic sources for live declare calls instead
    // of walking namespaces (a namespace walk hangs under jest's module
    // registry); stripping comments keeps void.js's commented-out
    // declaration from counting.
    expect(declaredClassesInSource()).toEqual(new Set(DECLARE_CLASSES));
  });

  it("no declare class inherits from an ES class", () => {
    const offenders = [];
    for (const name of DECLARE_CLASSES) {
      const ctor = resolveClass(name);
      if (!isDeclareClass(ctor)) {
        continue; // already reported by the first test
      }
      const base = esBaseOffender(ctor);
      if (base) {
        offenders.push(`${name} -> ${base.name || "(anonymous ES class)"}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});
