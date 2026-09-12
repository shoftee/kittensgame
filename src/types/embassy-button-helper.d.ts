// eslint-disable-next-line no-var
declare var EmbassyButtonHelper: {
  getTooltipHTML(
    controller: EmbassyTooltipController,
    model: EmbassyButtonTooltipModel,
  ): string;
  renderResourceChances(tooltip: HTMLElement, game: GamePage, race: Race): void;
};
