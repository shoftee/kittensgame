// Unit tests for com.nuclearunicorn.game.village.Kitten — the kitten model:
// seeded attribute generation, the three save/load shapes (seeded,
// compressed ssn, uncompressed), and the skill cap.
import { com } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";

const Kitten = com.nuclearunicorn.game.village.Kitten;

const JOB_NAMES = ["woodcutter", "farmer", "hunter"];

describe("com.nuclearunicorn.game.village.Kitten", () => {
  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.village.Kitten");
  });

  it("statics expose the save format constants", () => {
    expect(Kitten.SAVE_PACKET_OFFSET).toBe(100);
    expect(Kitten.SEED_MAX).toBe(999999);
  });

  it("the name tables are pinned: serialized ssn indexes must stay stable", () => {
    // Compressed saves store name/surname as base-100 table indexes, so the
    // tables are serialized state: append-only and never reordered.
    expect(Kitten.names).toEqual([
      "Angel",
      "Charlie",
      "Mittens",
      "Oreo",
      "Lily",
      "Ellie",
      "Amber",
      "Molly",
      "Jasper",
      "Oscar",
      "Theo",
      "Maddie",
      "Cassie",
      "Timber",
      "Meeko",
      "Micha",
      "Tami",
      "Plato",
      "Bea",
      "Cedar",
      "Cleo",
      "Dali",
      "Fiona",
      "Hazel",
      "Iggi",
      "Jasmine",
      "Kali",
      "Luna",
      "Reilly",
      "Reo",
      "Rikka",
      "Ruby",
      "Tammy",
      "Amy",
      "Henry",
    ]);
    expect(Kitten.surnames).toEqual([
      "Smoke",
      "Dust",
      "Chalk",
      "Fur",
      "Clay",
      "Paws",
      "Tails",
      "Sand",
      "Scratch",
      "Berry",
      "Shadow",
      "Ash",
      "Bark",
      "Bowl",
      "Brass",
      "Dusk",
      "Gaze",
      "Gleam",
      "Grass",
      "Moss",
      "Plaid",
      "Puff",
      "Rain",
      "Silk",
      "Silver",
      "Speck",
      "Stripes",
      "Tingle",
      "Wool",
      "Yarn",
      "Snail",
      "Rabbit",
    ]);
    // the 100-element budget that justifies appending-only
    expect(Kitten.names.length).toBeLessThanOrEqual(100);
    expect(Kitten.surnames.length).toBeLessThanOrEqual(100);
  });

  describe("generation", () => {
    it("generates a name, surname and trait from the class tables", () => {
      const sut = new Kitten();

      expect(Kitten.names).toContain(sut.name);
      expect(Kitten.surnames).toContain(sut.surname);
      expect(Kitten.traits).toContain(sut.trait);
      expect(sut.age).toBeGreaterThanOrEqual(5);
      expect(sut.exp).toBe(0);
      expect(sut.skills).toEqual({});
    });

    it("the same seed always produces the same kitten", () => {
      const a = new Kitten(12345);
      const b = new Kitten(12345);

      expect(b.name).toBe(a.name);
      expect(b.surname).toBe(a.surname);
      expect(b.trait).toBe(a.trait);
      expect(b.age).toBe(a.age);
      expect(b.color).toBe(a.color);
      expect(b.variety).toBe(a.variety);
      expect(b.rarity).toBe(a.rarity);
    });

    it("different seeds produce different kittens", () => {
      const a = new Kitten(1);
      const b = new Kitten(2);

      // not a hard guarantee of the RNG, but these two differ on every axis
      const differs =
        a.name !== b.name ||
        a.surname !== b.surname ||
        a.trait !== b.trait ||
        a.age !== b.age;
      expect(differs).toBe(true);
    });

    it("clamps seeds to the valid range", () => {
      const negative = new Kitten(-500);
      const huge = new Kitten(1e12);
      const fractional = new Kitten(99.9);

      expect(negative.seed).toBe(0);
      expect(huge.seed).toBe(Kitten.SEED_MAX);
      expect(fractional.seed).toBe(99);
    });

    it("non-numeric seeds fall back to zero", () => {
      const sut = new Kitten("not a number");

      expect(sut.seed).toBe(0);
    });

    it("a spread sample across the seed space covers the name table", () => {
      // The seeded LCG climbs its range slowly, so low seeds all draw the
      // first name; sample across the full 0..SEED_MAX space instead.
      const seen = new Set();
      for (let seed = 0; seed < Kitten.SEED_MAX; seed += 7919) {
        seen.add(new Kitten(seed).name);
      }

      expect(seen.size).toBeGreaterThan(20);
    });
  });

  describe("save/load round-trips", () => {
    it("the uncompressed shape round-trips identity and skills", () => {
      const original = new Kitten();
      original.name = "Mittens";
      original.surname = "Paws";
      original.age = 12;
      original.trait = Kitten.traits[0];
      original.color = 2;
      original.variety = 1;
      original.rarity = 0;
      original.skills = { woodcutter: 150.75, farmer: 0 };
      original.exp = 42;
      original.rank = 2;

      const save = original.save(false);
      const restored = new Kitten();
      restored.load(save);

      expect(restored.seed).toBeNull();
      expect(restored.name).toBe("Mittens");
      expect(restored.surname).toBe("Paws");
      expect(restored.age).toBe(12);
      expect(restored.trait).toBe(Kitten.traits[0]);
      expect(restored.color).toBe(2);
      expect(restored.variety).toBe(1);
      // only positive skills are saved
      expect(restored.skills.woodcutter).toBeCloseTo(150.8, 1);
      expect(restored.skills.farmer).toBeUndefined();
      expect(restored.exp).toBe(42);
      expect(restored.rank).toBe(2);
    });

    it("seeded kittens save the seed and skip the redundant identity", () => {
      const original = new Kitten(777);

      const save = original.save(false);

      expect(save.seed).toBe(777);
      expect(save.name).toBeUndefined();
      expect(save.surname).toBeUndefined();
      expect(save.trait).toBeUndefined();
    });

    it("the compressed shape encodes identity into the ssn", () => {
      const original = new Kitten();
      original.name = "Mittens";
      original.surname = "Paws";
      original.age = 12;
      original.trait = Kitten.traits[0];
      original.color = 0;
      original.variety = 0;
      original.rarity = 0;

      const save = original.save(true, JOB_NAMES);

      expect(save.ssn).toBeDefined();
      expect(save.seed).toBeUndefined();
      expect(save.skills).toBeUndefined(); // falsy values are not serialized

      const restored = new Kitten();
      restored.load(save, JOB_NAMES);

      expect(restored.name).toBe("Mittens");
      expect(restored.surname).toBe("Paws");
      expect(restored.age).toBe(12);
      expect(restored.trait).toBe(Kitten.traits[0]);
    });

    it("compressed skills collapse to a single number when all equal", () => {
      const original = new Kitten();
      original.skills = { woodcutter: 100, farmer: 100, hunter: 100 };

      const save = original.save(true, JOB_NAMES);

      expect(save.skills).toBe(100);
    });

    it("compressed skills stay an array when they differ", () => {
      const original = new Kitten();
      original.skills = { woodcutter: 100, farmer: 0, hunter: 300 };

      const save = original.save(true, JOB_NAMES);

      expect(save.skills).toEqual([100, 0, 300]);
    });

    it("compressed jobs are stored as indexes into jobNames", () => {
      const original = new Kitten();
      original.job = "hunter";

      const save = original.save(true, JOB_NAMES);
      expect(save.job).toBe(2);

      const restored = new Kitten();
      restored.load(save, JOB_NAMES);
      expect(restored.job).toBe("hunter");
    });

    it("load routes by payload shape: seed, then ssn, then uncompressed", () => {
      const seeded = new Kitten();
      seeded.load({ seed: 42 });
      expect(seeded.seed).toBe(42);

      const compressed = new Kitten();
      compressed.load(
        { ssn: Kitten.prototype._mergeSSN([0, 0, 10, 0, 0, 0, 0]) },
        JOB_NAMES,
      );
      expect(compressed.age).toBe(10);

      const plain = new Kitten();
      plain.load({
        name: "Amy",
        surname: "Wool",
        age: 3,
        trait: { name: "wise" },
        skills: {},
      });
      expect(plain.name).toBe("Amy");
      expect(plain.seed).toBeNull();
    });

    it("uncompressed traits re-resolve against the current table", () => {
      const original = new Kitten();
      original.trait = Kitten.traits[2]; // engineer

      const save = original.save(false);
      const restored = new Kitten();
      restored.load(save);

      expect(restored.trait.name).toBe("engineer");
      // same table entry object, so title changes flow through
      expect(restored.trait).toBe(Kitten.traits[2]);
    });

    it("skills above the cap are clamped on every load path", () => {
      const cap = 20001;

      const uncompressed = new Kitten();
      uncompressed.load({
        name: "A",
        surname: "B",
        age: 1,
        trait: { name: "none" },
        skills: { woodcutter: 99999 },
      });
      expect(uncompressed.skills.woodcutter).toBe(cap);

      const seeded = new Kitten(1);
      seeded.load({ seed: 1, skills: { woodcutter: 99999 } });
      expect(seeded.skills.woodcutter).toBe(cap);

      const seededNumberSkills = new Kitten(1);
      seededNumberSkills.load({ seed: 1, skills: 99999 }, JOB_NAMES);
      expect(seededNumberSkills.skills.woodcutter).toBe(cap);
    });
  });

  describe("seeded generation extremes", () => {
    it("seed 428130 rolls the extra-rarity branch", () => {
      const sut = new Kitten(428130);

      expect(sut.rarity).toBe(3);
    });
  });

  describe("saveCompressed coverage arms", () => {
    it("seeded kittens embed the seed in the compressed payload", () => {
      const original = new Kitten(777);

      const save = original.save(true, JOB_NAMES);

      expect(save.seed).toBe(777);
      expect(save.ssn).toBeDefined();
    });

    it("custom names outside the tables are written alongside the ssn", () => {
      const original = new Kitten();
      original.name = "Shoftee";
      original.surname = "TheCat";
      original.age = 5;
      original.trait = Kitten.traits[0];

      const save = original.save(true, JOB_NAMES);

      expect(save.name).toBe("Shoftee");
      expect(save.surname).toBe("TheCat");
    });

    it("loadCompressed clamps over-cap skills", () => {
      const ssn = Kitten.prototype._mergeSSN([0, 0, 10, 0, 0, 0, 0]);
      const compressed = new Kitten();
      compressed.load({ ssn, skills: [99999, 5, 30000] }, JOB_NAMES);

      expect(compressed.skills.woodcutter).toBe(20001);
      expect(compressed.skills.farmer).toBe(5);
      expect(compressed.skills.hunter).toBe(20001);
    });

    it("loadSeeded accepts array-form skills with over-cap values", () => {
      const seeded = new Kitten(1);
      seeded.load({ seed: 1, skills: [99999, 5, 30000] }, JOB_NAMES);

      expect(seeded.skills.woodcutter).toBe(20001);
      expect(seeded.skills.farmer).toBe(5);
      expect(seeded.skills.hunter).toBe(20001);
    });
  });

  describe("precisionRound", () => {
    it("rounds to the given decimal precision", () => {
      const sut = new Kitten();

      expect(sut.precisionRound(150.75, 1)).toBe(150.8);
      expect(sut.precisionRound(1.005, 2)).toBe(1.01);
      expect(sut.precisionRound(3.14159, 3)).toBe(3.142);
    });

    it("rounds to integers without a precision argument", () => {
      const sut = new Kitten();

      expect(sut.precisionRound(2.4)).toBe(2);
      expect(sut.precisionRound(2.6)).toBe(3);
    });

    it("returns big e-notation numbers unchanged", () => {
      const sut = new Kitten();

      // Past 2^53 (~9e15) a double has no fractional bits, so rounding any
      // precision is a no-op: the value must survive the shift/round/unshift
      // round-trip untouched.
      expect(sut.precisionRound(1.34e100, 100)).toBe(1.34e100);
      expect(sut.precisionRound(1.2345678901234e30, 5)).toBe(
        1.2345678901234e30,
      );
    });

    it("preserves the sign of big e-notation numbers", () => {
      const sut = new Kitten();

      expect(sut.precisionRound(-1.2345e40, 3)).toBe(-1.2345e40);
    });

    it("rounds the mantissa of a big number that is still representable", () => {
      const sut = new Kitten();

      // 12345678.56 is under 2^53, so its fractional .56 is real and survives
      // the shift; rounding to 1 decimal place should bite.
      expect(sut.precisionRound(12345678.56, 1)).toBe(12345678.6);
    });

    it("rounds small scientific notation number with a precision argument", () => {
      const sut = new Kitten();

      // parse from string because prettier removes e0
      expect(sut.precisionRound(Number("1.35e0"), 1)).toBe(1.4);

      expect(sut.precisionRound(1.345e1, 1)).toBe(13.5);
    });
  });
});
