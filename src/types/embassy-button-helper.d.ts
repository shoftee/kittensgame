// eslint-disable-next-line no-var
declare var EmbassyButtonHelper: {
  getTooltipHTML(
    controller: com.nuclearunicorn.game.ui.ButtonController,
    model: ButtonTooltipModel<EmbassyTooltipOptions>,
  ): string;
  renderResourceChances(tooltip: HTMLElement, game: GamePage, race: Race): void;
};

/** The options slice the embassy tooltip builder reads and rewrites. */
interface EmbassyTooltipOptions extends ButtonOptions {
  recalculateCheapestRace?: boolean;
  race: Race;
}
