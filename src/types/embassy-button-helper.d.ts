// eslint-disable-next-line no-var
declare var EmbassyButtonHelper: {
  getTooltipHTML(
    controller: EmbassyTooltipController,
    model: EmbassyButtonTooltipModel,
  ): string;
  renderResourceChances(tooltip: HTMLElement, game: GamePage, race: Race): void;
};

/** The options slice the embassy tooltip builder reads and rewrites. */
interface EmbassyTooltipOptions extends ButtonOptions {
  recalculateCheapestRace?: boolean;
  race: Race;
}

/** The controller surface the embassy tooltip builder consumes. */
interface EmbassyTooltipController {
  fetchModel(options: ButtonOptions): EmbassyButtonTooltipModel;
  fetchExtendedModel(model: EmbassyButtonTooltipModel): void;
  game: GamePage;
}

/** The model slice the embassy tooltip builder renders. */
interface EmbassyButtonTooltipModel extends ButtonTooltipModel {
  description?: string;
  options: EmbassyTooltipOptions;
}
