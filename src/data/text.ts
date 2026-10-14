export type TextResolver = (game: GamePage) => string;

export interface TextEntry {
  label?: string;
  description?: string | TextResolver;
  flavor?: string | TextResolver;
}

export function resolveText(
  value: string | TextResolver | undefined,
  game: GamePage,
): string | undefined {
  return typeof value === "function" ? value(game) : value;
}
