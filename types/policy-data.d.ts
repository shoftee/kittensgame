// eslint-disable-next-line no-var
declare var PolicyData: {
  getLabel(name: PolicyId): string;
  getDescription(name: PolicyId, game: GamePage): string;
  getPrices(name: PolicyId): ResourcePrice[];
};
