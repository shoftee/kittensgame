// eslint-disable-next-line no-var
declare var TechData: {
  getLabel(name: TechId): string;
  getDescription(name: TechId): string;
  getEffectDesc(name: TechId): string;
  getFlavor(name: TechId): string | undefined;
  getPrices(name: TechId): ResourcePrice[];
};
