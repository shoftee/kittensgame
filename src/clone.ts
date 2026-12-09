export function clone<T>(src: T): T {
  if (!src || typeof src !== "object") {
    return src;
  }
  if (Array.isArray(src)) {
    return src.map(clone) as T;
  }
  const obj = src as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const key in obj) {
    out[key] = clone(obj[key]);
  }
  return out as T;
}
