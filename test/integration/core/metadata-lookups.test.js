import sim from "@/test/helpers/sim";

let game;

beforeEach(() => {
  game = sim.makeGame();
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("bld.get", () => {
  it("returns undefined for an unknown building", () => {
    expect(game.bld.get("nonexistent")).toBeUndefined();
    expect(console.error).toHaveBeenCalled();
  });

  it("still finds real buildings", () => {
    expect(game.bld.get("ziggurat").name).toBe("ziggurat");
  });
});

describe("space.getPlanet", () => {
  it("returns undefined for an unknown planet", () => {
    expect(game.space.getPlanet("nonexistent")).toBeUndefined();
    expect(console.error).toHaveBeenCalled();
  });

  it("still finds real planets", () => {
    expect(game.space.getPlanet("moon").name).toBe("moon");
  });
});

describe("space.getBuilding", () => {
  it("returns undefined for an unknown space building", () => {
    expect(game.space.getBuilding("nonexistent")).toBeUndefined();
  });

  it("still finds real space buildings", () => {
    expect(game.space.getBuilding("moonOutpost").name).toBe("moonOutpost");
  });
});
