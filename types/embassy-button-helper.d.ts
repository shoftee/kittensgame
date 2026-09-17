// eslint-disable-next-line no-var
declare var EmbassyButtonHelper: {
  getTooltipHTML(
    controller: com.nuclearunicorn.game.ui.ButtonController,
    model: ButtonTooltipModel<EmbassyTooltipOptions>,
  ): React.ReactElement;
  renderResourceChances(game: GamePage, race: Race): React.ReactNode;
  getDevChanceLineHtml(
    game: GamePage,
    chanceLine: {
      title: string;
      chance: number;
      originalChance?: number;
      multi?: number;
    },
    ambassadorBonus: number,
  ): string;
};

/** The options slice the embassy tooltip builder reads and rewrites. */
interface EmbassyTooltipOptions extends ButtonOptions {
  recalculateCheapestRace?: boolean;
  race: Race;
}
