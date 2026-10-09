import sim from "@/test/helpers/sim";

let game;

beforeEach(() => {
  game = sim.makeGame();
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("workshop.get", () => {
  it("returns undefined for an unknown upgrade", () => {
    expect(game.workshop.get("nonexistent")).toBeUndefined();
    expect(console.error).toHaveBeenCalled();
  });

  it("still finds real upgrades", () => {
    expect(game.workshop.get("mineralHoes").name).toBe("mineralHoes");
  });

  it("caches a found upgrade under its own name", () => {
    const upgrade = game.workshop.get("mineralHoes");

    expect(game.workshop.metaCache["mineralHoes"]).toBe(upgrade);
  });

  it("serves a repeated lookup from the cache", () => {
    const upgrade = game.workshop.get("mineralHoes");
    game.workshop.upgrades = [];

    expect(game.workshop.get("mineralHoes")).toBe(upgrade);
  });
});

describe("workshop.getCraft", () => {
  it("returns undefined for an unknown recipe", () => {
    expect(game.workshop.getCraft("nonexistent")).toBeUndefined();
  });

  it("still finds real recipes", () => {
    expect(game.workshop.getCraft("steel").name).toBe("steel");
  });
});

describe("workshop.getZebraUpgrade", () => {
  it("returns undefined for an unknown zebra upgrade", () => {
    expect(game.workshop.getZebraUpgrade("nonexistent")).toBeUndefined();
    expect(console.error).toHaveBeenCalled();
  });

  it("still finds real zebra upgrades", () => {
    expect(game.workshop.getZebraUpgrade("bloodstoneInstitute").name).toBe(
      "bloodstoneInstitute",
    );
  });

  it("caches a found zebra upgrade under its own name", () => {
    const zebraUpgrade = game.workshop.getZebraUpgrade("bloodstoneInstitute");

    expect(game.workshop.metaCache["bloodstoneInstitute"]).toBe(zebraUpgrade);
  });

  it("serves a repeated lookup from the cache", () => {
    const zebraUpgrade = game.workshop.getZebraUpgrade("bloodstoneInstitute");
    game.workshop.zebraUpgrades = [];

    expect(game.workshop.getZebraUpgrade("bloodstoneInstitute")).toBe(
      zebraUpgrade,
    );
  });
});
