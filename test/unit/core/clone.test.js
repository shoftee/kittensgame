import { clone } from "@/src/clone";

describe("clone", () => {
  test("deep-copies arrays and objects and keeps functions by reference", () => {
    const unlocked = () => true;
    const source = {
      name: "energy",
      unlocked,
      prices: [{ name: "wood", val: 10 }],
    };

    const copy = clone(source);
    copy.prices[0].val = 20;

    expect(copy.unlocked).toBe(unlocked);
    expect(copy.name).toBe("energy");
    expect(source.prices[0].val).toBe(10);
  });
});
