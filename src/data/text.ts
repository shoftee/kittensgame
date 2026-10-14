export type TextResolver = (game: GamePage) => string;

export interface TextEntry {
  label?: string;
  description?: string | TextResolver;
  flavor?: string | TextResolver;
}

export function resolveText(
  value: string | TextResolver,
  game: GamePage,
): string;
export function resolveText(
  value: string | TextResolver | undefined,
  game: GamePage,
): string | undefined;
export function resolveText(
  value: string | TextResolver | undefined,
  game: GamePage,
) {
  return typeof value === "function" ? value(game) : value;
}
