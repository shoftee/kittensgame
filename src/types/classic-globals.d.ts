// Ambient names the typed src/ files use that are NOT already declared by the
// classic-tree declaration files in this directory (dojo-declare.d.ts has the
// full dojo surface, legacy-globals.d.ts the rest of the classic globals).
// Add a declaration here only when no classic-tree file already provides it.

declare function $I(key: string, args?: unknown[]): string;
