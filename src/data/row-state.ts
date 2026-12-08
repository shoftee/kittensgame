export type RowState<T, K extends keyof T = never> = T &
  Required<Pick<T, Extract<"on" | "val" | "effects", keyof T> | K>>;
