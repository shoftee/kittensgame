import sim from "@/test/helpers/sim";

let game;

beforeEach(() => {
  game = sim.makeGame();
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("science.get", () => {
  it("returns undefined for an unknown tech", () => {
    expect(game.science.get("nonexistent")).toBeUndefined();
    expect(console.error).toHaveBeenCalled();
  });

  it("still finds real techs", () => {
    expect(game.science.get("calendar").name).toBe("calendar");
  });
});
