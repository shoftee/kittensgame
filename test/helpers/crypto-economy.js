// Installs the full economy surface CrashBcoinButtonController.getPrices
// reads. The formula inputs are all fixed here so the tests exercise the
// real math, not mocked returns.
export function installCryptoEconomy(
  game,
  { moonOutpost = 0, factory = 4 } = {},
) {
  const building = (val) => ({ val });
  game.space = {
    getBuilding: jest.fn((name) =>
      building({ moonOutpost, spaceElevator: 5, orbitalArray: 2 }[name]),
    ),
  };
  game.bld.get = jest.fn((name) => building({ factory }[name]));
  game.getEffect = jest.fn(
    (effect) =>
      ({ tradeRatio: 0, shatterTCGain: 1, rrRatio: 0, heatPerTick: 1 })[
        effect
      ] ?? 0,
  );
  game.prestige.getBurnedParagonRatio = jest.fn(() => 0);
  game.diplomacy.get = jest.fn(() => ({ energy: 0 }));
  Object.assign(game.calendar, {
    ticksPerDay: 10,
    daysPerSeason: 400,
    seasonsPerYear: 4,
    getCryptoPrice: jest.fn(() => 600),
  });
  game.challenges = {
    getChallenge: jest.fn(() => ({ researched: false })),
  };
}
