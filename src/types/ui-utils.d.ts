// eslint-disable-next-line no-var
declare var UIUtils: {
  attachTooltip(
    game: GamePage,
    container: HTMLElement,
    topPosition?: number,
    leftPosition?: number,
    htmlProvider?: () => string,
  ): void;
  hideTooltip(game: GamePage): void;
};
