type KittenSaveData = {
  seed?: number;
  ssn?: number;
  name?: string;
  surname?: string;
  age?: number;
  trait?: { name: string };
  skills?: Record<string, number> | number[] | number;
  exp?: number;
  job?: string | number | null;
  engineerSpeciality?: CraftName | null;
  rank?: number;
  combatExp?: number;
  isLeader?: boolean;
  isAdopted?: boolean;
  favorite?: boolean;
  color?: number;
  variety?: number;
  rarity?: number;
};

/**
 * Kitten container
 */
export class Kitten {
  static SAVE_PACKET_OFFSET = 100;
  static SEED_MAX = 999999;

  // 100 names MAX!
  // Add new names at the end of the list
  static names = [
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
  ];
  // 100 surnames MAX!
  // Add new surnames at the end of the list
  static surnames = [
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
  ];

  static traits: GamePopTrait[] = [
    {
      name: "scientist",
      title: $I("village.trait.scientist"),
    },
    {
      name: "manager",
      title: $I("village.trait.manager"),
    },
    {
      name: "engineer",
      title: $I("village.trait.engineer"),
    },
    {
      name: "merchant",
      title: $I("village.trait.merchant"),
    },
    {
      name: "wise",
      title: $I("village.trait.wise"),
    },
    {
      name: "metallurgist",
      title: $I("village.trait.metallurgist"),
    },
    {
      name: "chemist",
      title: $I("village.trait.chemist"),
    },
    {
      name: "none",
      title: $I("village.trait.none"),
    },
  ];

  static colors = [
    {
      color: "#b17b3e",
    },
    {
      color: "#433219",
    },
    {
      color: "#dbb673",
    },
    {
      color: "black",
    },
    {
      color: "#9d6d28",
    },
    {
      color: "white",
    },
    {
      color: "#cfa660",
    },
  ];

  static varieties = [
    {
      style: "dual",
    },
    {
      style: "tabby",
    },
    {
      style: "torbie",
    },
    {
      style: "calico",
    },
    {
      style: "spots",
    },
  ];

  name = "Undefined";
  surname = "Undefined";

  job: string | null = null;
  trait: GamePopTrait = null as unknown as GamePopTrait;

  age = 0;

  skills: Record<string, number> = null as unknown as Record<string, number>;
  exp = 0;
  rank = 0;
  combatExp = 0;

  // a growth/skill potential, 0 if none
  rarity = 0;
  // kitten color, the higher the rarer, 0 if none
  color = 0;
  // rare kitten pattern variety
  variety = 0;

  isLeader = false;
  // obsolete
  isSenator = false;

  favorite = false;
  seed: number | null = null;

  declare engineerSpeciality?: CraftName | null;
  declare isAdopted?: boolean;
  declare fakeColor?: number;
  declare fakeVariety?: number;
  declare fakeName?: string;
  declare randTimer?: number;

  constructor(seed?: number | null) {
    if (seed !== undefined && seed !== null) {
      this.seed = this._normalizeSeed(seed);
      this._generateAttributes(this._createSeededRand(this.seed));
    } else {
      this._generateAttributes(this.rand.bind(this));
    }

    this.exp = 0;
    this.skills = {};
  }

  _generateAttributes(rand: (ratio: number) => number) {
    this.color = 0;
    this.variety = 0;
    this.rarity = 0;

    this.name = Kitten.names[rand(Kitten.names.length)];
    this.surname = Kitten.surnames[rand(Kitten.surnames.length)];
    this.trait = Kitten.traits[rand(Kitten.traits.length)];

    // kittens tend to be on the younger side with some basic minimal age
    this.age = 5 + rand(10);
    if (rand(100) < 30) {
      this.age += rand(30);
    }

    // 10% of chance to generate one of 6 primary colors (rare colors TBD)
    if (rand(100) <= 10) {
      this.color = rand(6) + 1;

      // 10% of chance of colored cat to be one of 5 rare varieties
      // (dual, tabby, torbie, calico, spots)
      if (rand(100) <= 10) {
        this.variety = rand(4) + 1;
      }
    }

    // 5% of kitten to be rarity 1 or 2, and extra 10% on top of it to be extra rare
    if (rand(100) <= 5) {
      this.rarity = rand(2) + 1;
      if (rand(100) <= 10) {
        this.rarity += 1;
      }
    }
  }

  rand(ratio: number) {
    return Math.floor(Math.random() * ratio);
  }

  _createSeededRand(seed: number) {
    let state = (seed + 1) % 2147483647;
    return function (ratio: number) {
      state = (state * 16807) % 2147483647;
      return Math.floor(((state - 1) / 2147483646) * ratio);
    };
  }

  _normalizeSeed(seed: number) {
    seed = Math.floor(Number(seed));
    if (!isFinite(seed)) {
      seed = 0;
    }
    return Math.max(0, Math.min(Kitten.SEED_MAX, seed));
  }

  load(data: KittenSaveData, jobNames: string[]) {
    if (data.seed !== undefined) {
      this.loadSeeded(data, jobNames);
    } else if (data.ssn != undefined) {
      this.loadCompressed(data, jobNames);
    } else {
      this.loadUncompressed(data);
    }
  }

  loadSeeded(data: KittenSaveData, jobNames: string[]) {
    this.seed = this._normalizeSeed(data.seed as number);
    this._generateAttributes(this._createSeededRand(this.seed));

    this.skills = {};
    const dataSkills = data.skills || 0;
    const compressedSkills =
      jobNames &&
      (typeof dataSkills == "number" || dataSkills instanceof Array);
    if (compressedSkills) {
      const sameSkill = typeof dataSkills == "number";
      for (let i = jobNames.length - 1; i >= 0; --i) {
        const skill = sameSkill ? dataSkills : dataSkills[i] || 0;
        this.skills[jobNames[i]] = Math.min(skill, 20001);
      }
    } else {
      this.skills = (data.skills as Record<string, number>) || {};
      for (const job in this.skills) {
        if (this.skills[job] > 20001) {
          this.skills[job] = 20001;
        }
      }
    }

    this.exp = data.exp || 0;
    this.job =
      typeof data.job == "number" ? jobNames[data.job] : data.job || null;
    this.engineerSpeciality = data.engineerSpeciality || null;
    this.rank = data.rank || 0;
    this.isLeader = data.isLeader || false;
    this.isSenator = false;
    this.isAdopted = data.isAdopted || false;
    this.favorite = data.favorite || false;
    this.combatExp = data.combatExp || 0;
  }

  loadUncompressed(data: KittenSaveData) {
    this.seed = null;
    this.name = data.name as string;
    this.surname = data.surname as string;
    this.age = data.age as number;
    this.skills = data.skills as Record<string, number>;
    this.exp = data.exp || 0;
    // load trait, getting current trait.title
    this.trait =
      Kitten.traits[
        this._getTraitIndex((data.trait as { name: string }).name) as number
      ];
    this.job = data.job as string | null;
    this.engineerSpeciality = data.engineerSpeciality || null;
    this.rank = data.rank || 0;
    this.combatExp = data.combatExp || 0;
    this.isLeader = data.isLeader || false;
    this.isSenator = false;
    this.isAdopted = data.isAdopted || false;
    this.color = data.color || 0;
    this.variety = data.variety || 0;
    this.rarity = data.rarity || 0;
    this.favorite = data.favorite || false;

    for (const job in this.skills) {
      if (this.skills[job] > 20001) {
        this.skills[job] = 20001;
      }
    }
  }

  /**
   * Courtesy of lodash
   * TODO: move me to the game/core?
   */
  precisionRound(number: number, precision: number) {
    number = Number(number);
    if (precision) {
      // Shift with exponential notation to avoid floating-point issues.
      let pair = (number.toString() + "e").split("e");
      const shiftedNumber = Number(
        pair[0] + "e" + (Number(pair[1]) + precision),
      );
      const value = Math.round(shiftedNumber);

      pair = (value.toString() + "e").split("e");
      const unshiftedNumber = Number(
        pair[0] + "e" + (Number(pair[1]) - precision),
      );

      return unshiftedNumber;
    }

    return Math.round(number);
  }

  loadCompressed(data: KittenSaveData, jobNames: string[]) {
    this.seed = null;
    const ssn = this._splitSSN(data.ssn as number, 7);
    this.name = data.name || Kitten.names[ssn[0]];
    this.surname = data.surname || Kitten.surnames[ssn[1]];
    this.age = ssn[2];
    this.trait = Kitten.traits[ssn[3]];
    this.color = ssn[4];
    this.variety = ssn[5];
    this.rarity = ssn[6];

    this.skills = {};
    const dataSkills = data.skills || 0;
    const sameSkill = typeof dataSkills == "number";
    for (let i = jobNames.length - 1; i >= 0; --i) {
      let skill = sameSkill ? dataSkills : (dataSkills as number[])[i] || 0;
      if (skill > 20001) {
        skill = 20001;
      }
      this.skills[jobNames[i]] = skill;
    }

    this.exp = data.exp || 0;
    this.job = data.job != undefined ? jobNames[data.job as number] : null;
    this.engineerSpeciality = data.engineerSpeciality || null;
    this.rank = data.rank || 0;
    this.combatExp = data.combatExp || 0;
    this.isLeader = data.isLeader || false;
    this.isSenator = false;
    this.isAdopted = data.isAdopted || false;
    this.favorite = data.favorite || false;
  }

  /**
   * As the max possible integer in JS is 2^53 ~= 90.07*100^7, with a packet offset of 100 only 7 numbers in 0..99 can be compressed, and the 8th number is limited to 0..89
   */
  _splitSSN(mergedResult: number, numberOfValues: number) {
    const values = [];
    for (let i = 0; i < numberOfValues; ++i) {
      const value = mergedResult % Kitten.SAVE_PACKET_OFFSET;
      mergedResult -= value;
      mergedResult /= Kitten.SAVE_PACKET_OFFSET;
      values.push(value);
    }
    return values;
  }

  save(compress: boolean, jobNames: string[]) {
    return compress ? this.saveCompressed(jobNames) : this.saveUncompressed();
  }

  saveUncompressed() {
    // only save positive job skills to reduce save code size
    const saveSkills: Record<string, number> = {};
    for (const job in this.skills) {
      if (this.skills[job] > 0) {
        // Round skill exp to the x.y precision to avoid long numbers in saves
        saveSkills[job] = this.precisionRound(this.skills[job], 1);
      }
    }
    const save: KittenSaveData = {
      skills: saveSkills,
      exp: this.exp || undefined,
      job: this.job || undefined,
      engineerSpeciality: this.engineerSpeciality || undefined,
      rank: this.rank || undefined,
      combatExp: this.combatExp || undefined,
      isLeader: this.isLeader || undefined,
      isAdopted: this.isAdopted || undefined,
      favorite: this.favorite || undefined,
    };
    if (this.seed !== null && this.seed !== undefined) {
      save.seed = this.seed;
    } else {
      save.name = this.name;
      save.surname = this.surname;
      save.age = this.age;
      save.color = this.color || undefined;
      save.variety = this.variety || undefined;
      save.rarity = this.rarity || undefined;
      save.trait = { name: this.trait.name };
    }
    return save;
  }

  saveCompressed(jobNames: string[]) {
    let skills: number[] | number = [];
    let minSkill = Number.MAX_VALUE;
    let maxSkill = -minSkill;
    for (let i = 0; i < jobNames.length; ++i) {
      const skill = this.skills[jobNames[i]] || 0;
      skills[i] = this.precisionRound(skill, 1);
      minSkill = Math.min(skill, minSkill);
      maxSkill = Math.max(skill, maxSkill);
    }
    if (minSkill == maxSkill) {
      skills = maxSkill;
    }

    // don't serialize falsy values
    const compressedSave: KittenSaveData = {
      skills: skills || undefined,
      exp: this.precisionRound(this.exp, 1) || undefined,
      job: this.job ? jobNames.indexOf(this.job) : undefined,
      engineerSpeciality: this.engineerSpeciality || undefined,
      rank: this.rank || undefined,
      combatExp: this.combatExp || undefined,
      isLeader: this.isLeader || undefined,
      isAdopted: this.isAdopted || undefined,
      favorite: this.favorite || undefined,
    };
    if (this.seed !== null && this.seed !== undefined) {
      compressedSave.seed = this.seed;
    }
    // If this.seed is defined, then this data is redundant, since all the
    // information can be derived from the seed. However, old versions of
    // the game will fail to load saves that only have the seed. Thus we
    // keep writing the redundant info until all supported versions of the
    // game can load from seed.
    const nameIndex = Kitten.names.indexOf(this.name);
    const surnameIndex = Kitten.surnames.indexOf(this.surname);
    compressedSave.ssn = this._mergeSSN([
      nameIndex > -1 ? nameIndex : 0,
      surnameIndex > -1 ? surnameIndex : 0,
      this.age,
      this._getTraitIndex(this.trait.name) as number,
      this.color,
      this.variety,
      this.rarity,
    ]);

    // Custom sur/names. indexOf returns -1 for a name that isn't in the list;
    if (nameIndex < 0 || surnameIndex < 0) {
      compressedSave.name = this.name;
      compressedSave.surname = this.surname;
    }
    return compressedSave;
  }

  /**
   * As the max possible integer in JS is 2^53 ~= 90.07*100^7, with a packet offset of 100 only 7 numbers in 0..99 can be compressed, and the 8th number is limited to 0..89
   */
  _mergeSSN(values: number[]) {
    let result = 0;
    for (let i = values.length - 1; i >= 0; --i) {
      result *= Kitten.SAVE_PACKET_OFFSET;
      result += values[i];
    }
    return result;
  }

  _getTraitIndex(name: string) {
    for (let i = Kitten.traits.length - 1; i >= 0; i--) {
      if (Kitten.traits[i].name === name) {
        return i;
      }
    }
  }
}

registerClass("com.nuclearunicorn.game.village.Kitten", Kitten);
