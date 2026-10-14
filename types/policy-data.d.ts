// eslint-disable-next-line no-var
declare var PolicyData: {
  getLabel(name: PolicyId): string;
  getDescription(name: PolicyId, game: GamePage): string;
  getPrices(name: PolicyId): ResourcePrice[];
  getBlocks(name: PolicyId): PolicyId[];
  getUnlocks(name: PolicyId): Record<string, MetaSignal[]> | undefined;
  getUpgrades(
    name: PolicyId,
    game: GamePage,
  ): Record<string, string[]> | undefined;
};
