// @ts-check
/**
 * Diplomacy
 */
dojo.declare("classes.managers.DiplomacyManager", null, {
  id: null,
  game: null,

  defaultGoldCost: 15,
  defaultManpowerCost: 50,
  baseGoldCost: 15,
  baseManpowerCost: 50,

  cachedAmbassadorEffects: null, //We need to cache this separately from globalEffectsCached because, I dunno, reasons.  ???  I guess there just are problems with how globalEffectsCached is recalculated, & we want these cached effects to update every tick.

  nonRandomTrades: 0, //Way to prevent using the undo feature to exploit RNG
  nonRandomResetDays: 0, //nonRandomTrades will get reset to 0 after enough game-days have passed

  races: [
    {
      name: "lizards",
      title: $I("trade.race.lizards"),
      standing: 0.25,
      embassyPrices: [
        {
          name: "culture",
          val: 100,
        },
      ],
      buys: [{ name: "minerals", val: 1000 }],
      sells: [
        {
          name: "wood",
          value: 500,
          chance: 1,
          width: 0.08,
          seasons: {
            spring: -0.05,
            summer: 0.35, //Wood surplus, as lumber harvest is well & truly over, & domestic demand is already satisfied
            autumn: 0.15,
            winter: 0.05,
          },
        },
        {
          name: "beam",
          value: 10,
          chance: 0.25,
          width: 0.15,
          minLevel: 5,
          seasons: {
            spring: -0.15,
            summer: 0.2, //Late summer-early autumn: surplus wood is gradually turned into beams
            autumn: 0.2,
            winter: 0.1,
          },
        },
        {
          name: "scaffold",
          value: 1,
          chance: 0.1,
          width: 0.1,
          minLevel: 10,
          seasons: {
            spring: -0.1,
            summer: 0.05,
            autumn: 0.3, //By autumn, most beams are turned into scaffold
            winter: 0.1,
          },
        },
        {
          name: "manuscript",
          value: 4,
          chance: -0.03,
          width: 0.42,
          minLevel: 25,
          seasons: {
            spring: 0.08,
            summer: 0.5, //Lots of literature & music is published in late spring, in time for summer festivals
            autumn: -0.04,
            winter: -0.12,
          },
        },
        {
          name: "furs",
          value: 12,
          chance: -0.06,
          width: 0.25,
          minLevel: 40,
          seasons: {
            spring: -0.05,
            summer: 0.2,
            autumn: 0.1,
            winter: -0.5, //High domestic demand for furs
          },
        },
      ],
      collapsed: false,
      pinned: false,
    },
    {
      name: "sharks",
      title: $I("trade.race.sharks"),
      standing: 0,
      embassyPrices: [
        {
          name: "culture",
          val: 100,
        },
      ],
      buys: [{ name: "iron", val: 100 }],
      sells: [
        {
          name: "catnip",
          value: 35000,
          chance: 1,
          width: 0.15,
          seasons: {
            spring: 0.2,
            summer: -0.05,
            autumn: 0.15,
            winter: 0.45, //Peak catnip harvest time--no like actually please buy our catnip we don't want it we have too much
          },
        },
        {
          name: "parchment",
          value: 5,
          chance: 0.25,
          width: 0.25,
          minLevel: 5,
          seasons: {
            spring: 0.15,
            summer: -0.35, //Parchment production season
            autumn: -0.05,
            winter: 0.4, //Domestic demand is satisfied by now, surplus can be sold
          },
        },
        {
          name: "manuscript",
          value: 3,
          chance: 0.15,
          width: 0.25,
          minLevel: 10,
          seasons: {
            spring: -0.15, //Running out of parchments...printing presses sit idle
            summer: -0.35,
            autumn: 0.35, //Parchments are finished --> peak printing season
            winter: 0.1,
          },
        },
        {
          name: "compedium",
          value: 1,
          chance: 0.1,
          width: 0.25,
          minLevel: 15,
          seasons: {
            spring: 0.4, //Peer review finishes, papers can be published
            summer: 0.2,
            autumn: -0.15,
            winter: -0.3, //Papers are stuck in peer review
          },
        },
        {
          name: "oil",
          value: 160,
          chance: -0.01,
          width: 0.7,
          minLevel: 25,
          seasons: {
            //Bio-oil made from catnip
            spring: 0.2,
            summer: -0.1,
            autumn: -0.1,
            winter: 0.3, //Peak catnip harvest time
          },
        },
        {
          name: "plastic",
          value: 0.5,
          chance: -0.2,
          width: 0.7,
          minLevel: 40,
          seasons: {
            //Bioplastic made from catnip
            spring: 0.25, //Takes a few weeks to process all the oil into plastic
            summer: 0.1,
            autumn: -0.2,
            winter: -0.1,
          },
        },
      ],
      collapsed: false,
      pinned: false,
    },
    {
      name: "griffins",
      title: $I("trade.race.griffins"),
      standing: -0.15,
      embassyPrices: [
        {
          name: "culture",
          val: 1000,
        },
      ],
      buys: [{ name: "wood", val: 500 }],
      sells: [
        {
          name: "iron",
          value: 250,
          chance: 1,
          width: 0.12,
          seasons: {
            spring: -0.25,
            summer: -0.05,
            autumn: 0.35,
            winter: -0.2,
          },
        },
        {
          name: "steel",
          value: 25,
          chance: 0.25,
          width: 0.1,
          minLevel: 5,
          seasons: {
            spring: -0.15,
            summer: 0.1,
            autumn: 0.15,
            winter: -0.4, //Coal is burned for heating, less is available for industrial use
          },
        },
        {
          name: "gear",
          value: 5,
          chance: 0.1,
          width: 0.25,
          minLevel: 10,
          seasons: {
            spring: 0,
            summer: 0.1,
            autumn: 0.25,
            winter: -0.35, //Production lines shut down during winter due to weather
          },
        },
        {
          name: "alloy",
          value: 2,
          chance: -0.05,
          width: 0.18,
          minLevel: 20,
          seasons: {
            spring: -0.05,
            summer: 0.05,
            autumn: 0.2,
            winter: -0.2,
          },
        },
        {
          name: "microchip",
          value: 6,
          chance: -0.125,
          width: 0.5,
          minLevel: 30,
          seasons: {
            spring: -0.25, //High domestic demand for chips; few available for export
            summer: 0.05,
            autumn: 0.3,
            winter: -0.7,
          },
        },
      ],
      collapsed: false,
      pinned: false,
    },
    {
      name: "nagas",
      title: $I("trade.race.nagas"),
      standing: 0,
      hidden: true,
      buys: [{ name: "ivory", val: 500 }],
      embassyPrices: [
        {
          name: "culture",
          val: 500,
        },
      ],
      sells: [
        //Stone-based materials are available year-round.
        //Seasonal variation is due to cultural influences, not resource availability.
        {
          name: "minerals",
          value: 1000,
          chance: 1,
          width: 0.18,
          seasons: {
            spring: 0.25,
            summer: 0.05,
            autumn: -0.35, //Holiday season.  International trade slows down.
            winter: -0.05,
          },
        },
        {
          name: "slab",
          value: 5,
          chance: 0.75,
          width: 0.15,
          minLevel: 5,
          seasons: {
            spring: 0.3, //Working season.  Peak time for international trade.
            summer: 0.075,
            autumn: -0.4,
            winter: -0.075,
          },
        },
        {
          name: "concrate",
          value: 5,
          chance: 0.25,
          width: 0.05,
          minLevel: 10,
          seasons: {
            spring: 0.4, //Variance is higher for concrete blocks since they do be heavy
            summer: 0.1,
            autumn: -0.45,
            winter: -0.1,
          },
        },
        {
          name: "megalith",
          value: 1,
          chance: 0.1,
          width: 0.1,
          minLevel: 15,
          seasons: {
            spring: 0.48, //Megaliths are hard to transport due to sheer physical dimensions,
            summer: 0.12, //so the seasonal variance is even higher.
            autumn: -0.48,
            winter: -0.12,
          },
        },
        {
          name: "uranium",
          value: 0.2,
          chance: -0.08,
          width: 0.1,
          minLevel: 40,
          seasons: {
            spring: 0.6, //Working season.
            summer: 0.1,
            autumn: -0.4,
            winter: -0.3,
          },
        },
        {
          name: "thorium",
          value: 0.05,
          chance: -0.16,
          width: 0.04,
          minLevel: 55,
          seasons: {
            spring: 0.5, //Working season.
            summer: 0.2,
            autumn: -0.7,
            winter: -0.3,
          },
        },
      ],
      collapsed: false,
      pinned: false,
    },
    {
      name: "zebras",
      hidden: true,
      title: $I("trade.race.zebras"),
      //evil little bastards
      standing: -0.3,
      embassyPrices: [
        {
          name: "culture",
          val: 25000,
        },
      ],
      buys: [{ name: "slab", val: 50 }],
      sells: [
        {
          name: "iron",
          value: 300,
          chance: 1,
          width: 0.08,
          seasons: {
            spring: 0,
            summer: 0.15, //Stronger focus on raw resource extraction
            autumn: -0.1,
            winter: -0.2,
          },
        },
        {
          name: "plate",
          value: 2,
          chance: 0.65,
          width: 0.25,
          seasons: {
            spring: 0.05,
            summer: -0.15,
            autumn: 0.05,
            winter: 0.25, //Stronger focus on crafting refined resources
          },
        },
        {
          name: "alloy",
          value: 0.25,
          chance: 0.05,
          width: 0.05,
          minLevel: 5,
          seasons: {
            spring: -0.02,
            summer: 0,
            autumn: 0.03,
            winter: 0.08, //Stronger focus on crafting refined resources
          },
        },
        {
          name: "steel",
          value: 0.01,
          chance: -0.05,
          width: 0.1,
          minLevel: 15,
          seasons: {
            //Requires ambassadors
            spring: -0.15,
            summer: -0.15,
            autumn: 0,
            winter: 0.3, //Stronger focus on crafting refined resources
          },
        },
        {
          name: "starchart",
          value: 0.05,
          chance: -0.15,
          width: 0.6,
          minLevel: 30,
          seasons: {
            //The zebras hate you
            spring: 0.2,
            summer: -0.5, //All the smoke from the refineries makes stargazing hard
            autumn: 0.15,
            winter: -0.8, //Again, too much smoke
          },
        },
        {
          name: "coal",
          value: 0.004,
          chance: -0.2,
          width: 0.25,
          minLevel: 50,
          seasons: {
            //They're quite stingy with their resources
            spring: 0.05,
            summer: 0.2, //Stronger focus on raw resource extraction
            autumn: 0.05,
            winter: -0.15,
          },
        },
        {
          name: "unobtainium",
          value: 1e-6 /*might be too high, even*/,
          chance: -0.245,
          width: 0.3,
          minLevel: 80,
          seasons: {
            //Exists purely to taunt the player
            spring: -0.1,
            summer: 0.6, //Stronger focus on raw resource extraction
            autumn: 0.2,
            winter: -0.4,
          },
        },
      ],
      unlocks: {
        policies: ["zebraRelationsAppeasement", "zebraRelationsBellicosity"],
      },
      collapsed: false,
      pinned: false,
    },
    {
      name: "spiders",
      hidden: true,
      title: $I("trade.race.spiders"),
      //friendly, but not much
      standing: 0.15,
      embassyPrices: [
        {
          name: "culture",
          val: 5000,
        },
      ],
      buys: [{ name: "scaffold", val: 50 }],
      sells: [
        {
          name: "coal",
          value: 350,
          chance: 1,
          width: 0.15,
          seasons: {
            spring: 0,
            summer: 0.05,
            autumn: 0.15,
            winter: -0.05, //Domestic demand leaves slightly less available for selling
          },
        },
        {
          name: "oil",
          value: 100,
          chance: 0.25,
          width: 0.15,
          minLevel: 5,
          seasons: {
            spring: 0.11, //Oil not burned in the winter becomes surplus
            summer: -0.01,
            autumn: 0.04,
            winter: -0.06,
          },
        },
        /*{name: "silk", value: 1, chance: -0.1, width: 0.3, minLevel: 15, seasons: {
				"spring": 0.6,
				"summer": -0.5,
				"autumn": -0.9,
				"winter": 1.5
			}},*/
        {
          name: "plastic",
          value: 1,
          chance: -0.2,
          width: 0.8,
          minLevel: 15,
          seasons: {
            //Spider plastic is made from their own silk
            spring: 1.0,
            summer: -0.3,
            autumn: -0.6,
            winter: 2.0,
          },
        },
        // Spiders will sell some plastics with A LOT OF ambassadors.
        // Numbers are small on purpose. Buffing better than nerfing.
      ],
      collapsed: false,
      pinned: false,
    },
    {
      name: "dragons",
      hidden: true,
      title: $I("trade.race.dragons"),
      standing: 0,
      embassyPrices: [
        {
          name: "culture",
          val: 7500,
        },
      ],
      buys: [{ name: "titanium", val: 250 }],
      sells: [
        //Not affected by Cath seasons because they're so technologically advanced they don't care
        { name: "uranium", value: 1, chance: 0.95, width: 0.25 },
        { name: "thorium", value: 1, chance: 0.5, width: 0.25, minLevel: 5 },
        {
          name: "temporalFlux",
          value: 0.2,
          chance: -0.075,
          width: 0.18,
          minLevel: 30,
        },
        {
          name: "antimatter",
          value: 0.1,
          chance: -0.175,
          width: 0.18,
          minLevel: 50,
        },
      ],
      collapsed: false,
      pinned: false,
    },
    {
      name: "leviathans",
      hidden: true,
      title: $I("trade.race.leviathans"),
      standing: 0,
      buys: [{ name: "unobtainium", val: 5000 }],
      sells: [
        //Not affected by Cath seasons in the slightest because they live offworld
        { name: "starchart", value: 250, chance: 0.5, width: 0.8 },
        { name: "timeCrystal", value: 0.25, chance: 0.98, width: 0.15 },
        { name: "sorrow", value: 1, chance: 0.15, width: 0.1 },
        { name: "relic", value: 1, chance: 0.05, width: 0 },
        { name: "temporalFlux", value: 3, chance: -0.1, width: 0.2 },
        { name: "tears", value: 1500, chance: -0.1, width: 0.8 },
      ],
      unlocks: {
        policies: ["transkittenism", "necrocracy", "radicalXenophobia"],
      },
      collapsed: false,
      pinned: false,
    },
  ],

  constructor: function (game) {
    this.game = game;
    this.cachedAmbassadorEffects = {};
  },

  get: function (raceName) {
    for (var i = 0; i < this.races.length; i++) {
      if (this.races[i].name == raceName) {
        return this.races[i];
      }
    }
    console.error("Failed to get race for id '" + raceName + "'");
    return null;
  },

  /**
   * Calculates which race (out of all the unlocked races) has the least expensive embassy.
   * If no race is unlocked, returns null.
   * @return string | null	The internal name of the race chosen
   */
  getCheapestEmbassy: function () {
    var priceCoeficient = 1 - this.game.getEffect("embassyCostReduction");
    var fakeEmbassies = this.game.getEffect("embassyFakeBought");

    var raceArr = [];
    this.races.forEach(function (race) {
      if (race.unlocked && race.embassyPrices) {
        //Duplicate of EmbassyButtonController#getPrices logic
        raceArr.push({
          name: race.name,
          price:
            race.embassyPrices[0].val *
            priceCoeficient *
            Math.pow(1.15, race.embassyLevel + fakeEmbassies),
        });
      }
    });
    //raceArr now holds information on each unlocked race & the price of its embassy
    if (raceArr.length < 1) {
      return null;
    }
    raceArr.sort(function (a, b) {
      return a.price - b.price;
    });
    return raceArr[0].name;
  },

  getTradeRatio: function () {
    return (
      this.game.getEffect("tradeRatio") +
      this.game.village.getEffectLeader("merchant", 0)
    );
  },

  getDisplayTradeValue: function (value) {
    return this.game.getDisplayValueExt(value, false, false, 0);
  },

  resetState: function () {
    for (var i = 0; i < this.races.length; i++) {
      var race = this.races[i];
      race.embassyLevel = 0;
      race.unlocked = false;
      race.collapsed = false;
      race.pinned = false;
      race.energy = 0;
      race.duration = 0;
    }
    this.nonRandomTrades = 0;
    this.nonRandomResetDays = 0;
    this.cachedAmbassadorEffects = {};
  },

  save: function (saveData) {
    saveData.diplomacy = {
      races: this.game.bld.filterMetadata(this.races, [
        "name",
        "embassyLevel",
        "unlocked",
        "collapsed",
        "energy",
        "duration",
        "pinned",
      ]),
    };
    if (this.get("leviathans").autoPinned) {
      saveData.diplomacy.autoPinLeviathans = true;
    }
  },

  load: function (saveData) {
    if (saveData.diplomacy) {
      this.game.bld.loadMetadata(this.races, saveData.diplomacy.races, "races");
      this.get("leviathans").autoPinned =
        saveData.diplomacy.autoPinLeviathans || false;
    }
    this.nonRandomTrades = 0; //Don't preserve this in the save-state (has very little meaningful gameplay value)
    this.nonRandomResetDays = 0;
    this.cachedAmbassadorEffects = {};
  },

  hasUnlockedRaces: function () {
    for (var i = 0; i < this.races.length; i++) {
      if (this.races[i].unlocked) {
        return true;
      }
    }
    return false;
  },

  /**
   * Counts the TOTAL number of embassies built across all races in the current run.
   * @return A nonnegative integer
   */
  getSumEmbassyLevels: function () {
    var retVal = 0;
    this.races.forEach(function (race) {
      retVal += race.embassyLevel;
    });
    return retVal;
  },

  /**
   * Returns true if particular resource can be traded to you by a race
   */
  isValidTrade: function (sell, race) {
    var resName = sell.name;
    var hasHighEnoughEmbassyLevel =
      !sell.minLevel || race.embassyLevel >= sell.minLevel;
    var isResourceTradeable =
      this.game.resPool.get(resName).unlocked ||
      resName === "coal" ||
      resName === "uranium" ||
      race.name === "leviathans";
    var positiveChance =
      sell.chance + this.getAmbassadorEffect("tradeNormalResChance") > 0;
    return hasHighEnoughEmbassyLevel && isResourceTradeable && positiveChance;
  },

  getAmbassadorEffect: function (effectName) {
    return this.cachedAmbassadorEffects[effectName] || 0; //+ this.game.getEffect("zebra" + effectName);
  },

  unlockRandomRace: function () {
    var unmetRaces = [];
    var hasLockedHiddenRaces = false;

    for (var i = 0; i < this.races.length; i++) {
      if (!this.races[i].unlocked) {
        if (!this.races[i].hidden) {
          unmetRaces.push(this.races[i]);
        } else {
          hasLockedHiddenRaces = true;
        }
      }
    }

    if (!unmetRaces.length && !hasLockedHiddenRaces) {
      return null;
    }

    //nagas like highly cultural kittens :3
    var nagas = this.get("nagas");
    if (!nagas.unlocked && this.game.resPool.get("culture").value >= 1500) {
      nagas.unlocked = true;
      return nagas;
    }

    var zebras = this.get("zebras");
    if (!zebras.unlocked && this.game.resPool.get("ship").value >= 1) {
      zebras.unlocked = true;
      this.game.workshop.get("caravanserai").unlocked = true;
      this.game.science.getPolicy("zebraRelationsAppeasement").unlocked = true;
      this.game.science.getPolicy("zebraRelationsBellicosity").unlocked = true;
      return zebras;
    }

    var spiders = this.get("spiders");
    if (
      !spiders.unlocked &&
      this.game.resPool.get("ship").value >= 100 &&
      this.game.resPool.get("science").maxValue > 125000
    ) {
      spiders.unlocked = true;
      return spiders;
    }

    var dragons = this.get("dragons");
    if (
      !dragons.unlocked &&
      this.game.science.get("nuclearFission").researched
    ) {
      dragons.unlocked = true;
      return dragons;
    }

    var raceId = Math.floor(Math.random() * unmetRaces.length);

    if (unmetRaces[raceId]) {
      //someone reported a bug there, to be investigated later
      unmetRaces[raceId].unlocked = true;
      return unmetRaces[raceId];
    }
    return null;
  },

  //Update chance & amount for certain writing-themed resources based on time elapsed in current run.
  updateSharkScribes: function () {
    var hasPolicy = this.game.science.getPolicy(
      "sharkRelationsScribes",
    ).researched;
    var sellParchmentParams = this.get("sharks").sells[1]; //I don't like hard-coding these things.  Can we change this eventually?
    var sellManuscriptParams = this.get("sharks").sells[2];
    var buyIronParams = this.get("sharks").buys[0];
    if (!hasPolicy) {
      //Set things back to their original values.
      sellParchmentParams.value = 5;
      sellParchmentParams.chance = 0.25;
      sellManuscriptParams.value = 3;
      sellManuscriptParams.chance = 0.15;
      buyIronParams.val = 100;
      return;
    }
    //Else, Shark Relations Scribes is researched, so we scale trade amounts based on time elapsed.
    //Note: calendar.year is always an integer, calendar.trueYear counts fractional years
    var calendar = this.game.calendar;
    var timeElapsed = calendar.year + calendar.trueYear();
    if (!this.game.startedWithoutChronospheres) {
      //Having Chronosphere'd your way into this run counts as having existed for 2000 more years.  Number subject to balancing.
      //Exists because by now, the trades need to be more lucrative in order to be worth doing at all.
      timeElapsed += 4000;
    }
    if (timeElapsed < 0) {
      /*sanity check*/ timeElapsed = 0;
    }

    sellParchmentParams.chance = Math.min(0.4 + timeElapsed / 33333, 1); //Reach 100% chance around year 10k-ish with 0 embassies
    sellParchmentParams.value = 5 + Math.pow(timeElapsed, 1.25) / 1000;
    sellManuscriptParams.chance = Math.min(0.2 + timeElapsed / 100000, 1); //Reach 100% chance around year 40k-ish with 0 embassies
    sellManuscriptParams.value = 3.3 + timeElapsed / 545;

    //Scale with Black Libraries so we can be more generous to lategame players:
    var libraryRatio = 1 + 0.03 * this.game.religion.getTU("blackLibrary").on;
    sellParchmentParams.value *= libraryRatio;
    sellManuscriptParams.value *= libraryRatio;

    //Iron cost should increase over time to keep cost efficiency balanced.
    //But we also want it to always be a round number.
    var rawValue =
      timeElapsed / 8; /*I think 8 is good here, but it's subject to balancing*/
    if (rawValue < 301) {
      //<minimum>, 150, 200, 250, 300
      rawValue = 50 * Math.floor(rawValue / 50);
    } else if (rawValue < 501) {
      //300, 400, 500
      rawValue = 100 * Math.floor(rawValue / 100);
    } else if (rawValue < 1501) {
      //500, 750, 1000, 1250, 1500
      rawValue = 250 * Math.floor(rawValue / 250);
    } else if (rawValue < 2501) {
      //1500, 2000, 2500
      rawValue = 500 * Math.floor(rawValue / 500);
    } else if (rawValue < 10001) {
      //2500, 3750, 5000, 6250, 7500, 8750, 10k
      rawValue = 1250 * Math.floor(rawValue / 1250);
    } else {
      rawValue = 11111; //Maximum iron cost of 11k
    }
    buyIronParams.val = Math.max(125, rawValue); //Minimum iron cost of 125
  },

  update: function () {
    if (!this.hasUnlockedRaces()) {
      var unlockYear =
        this.game.prestige.getPerk("navigationDiplomacy").researched &&
        this.game.resPool.get("ship").value > 0
          ? 0
          : this.game.prestige.getPerk("diplomacy").researched
            ? 1
            : this.game.karmaKittens > 0
              ? 5
              : 20;

      if (this.game.calendar.year < unlockYear) {
        return;
      }

      var race = this.unlockRandomRace();

      this.game.diplomacyTab.visible = true;
      this.game.render();

      this.game.msg($I("trade.msg.emissary", [race.title]), "notice");
    }
    this.checkQueueEmbassyUnlockCondition();

    if (this.game.ironWill && this.game.challenges.isActive("blackSky")) {
      // BSK+IW emissaries
      var sharks = this.get("sharks");
      var griffins = this.get("griffins");
      if (this.hasUnlockedRaces()) {
        if (!sharks.unlocked) {
          this.game.msg($I("trade.msg.emissary", [sharks.title]), "notice");
          sharks.unlocked = true;
        }
        if (!griffins.unlocked) {
          this.game.msg($I("trade.msg.emissary", [griffins.title]), "notice");
          griffins.unlocked = true;
        }
      }

      // BSK+IW free trade!
      this.baseGoldCost = this.defaultGoldCost;
      this.baseManpowerCost = this.defaultManpowerCost;
      if (!this.game.workshop.get("goldOre").researched) {
        this.baseGoldCost =
          this.game.resPool.get("gold").value == 0 ? 0 : this.defaultGoldCost;
        this.baseManpowerCost =
          this.game.resPool.get("manpower").value == 0
            ? 0
            : this.defaultManpowerCost;
      }

      // BSK+IW discount!
      for (var i = 0; i < griffins.buys.length; i++) {
        if (griffins.buys[i].name == "wood") {
          griffins.buys[i].val = 400;
        }
      }

      // sharks got science!
      for (var i = 0; i < sharks.sells.length; i++) {
        var sellResource = sharks.sells[i];
        if (sellResource["name"] == "catnip") {
          sellResource.name = "science";
          sellResource.value = 80;
          sellResource.seasons = {
            spring: 0,
            summer: -0.1,
            autumn: -0.2,
            winter: -0.5,
          };
        }
      }
    }
  },

  /**
   * Evaluates the unlock condition for whether or not the player can queue embassies.
   * Calls the unlockQueueSource function if the player has met the requirements.
   * Has no return value.
   */
  checkQueueEmbassyUnlockCondition: function () {
    var queueManager = this.game.time.queue;
    if (queueManager.queueSources["embassies"] === true) {
      //Queuing embassies is already unlocked!
      return;
    }
    if (!this.game.science.get("writing").researched) {
      //Embassies are not unlocked yet.
      return;
    }
    if (
      this.game.prestige.getPerk("ambassadors").researched ||
      this.game.science.getPolicy("bigStickPolicy").researched
    ) {
      //One of these two items is required in order to queue embassies.
      var unlockedEmbassies = 0;
      this.races.forEach(function (race) {
        if (race.unlocked && race.embassyPrices) {
          unlockedEmbassies += 1;
        }
      });
      if (unlockedEmbassies > 0) {
        queueManager.unlockQueueSource("embassies");
      }
    }
  },

  onLeavingIW: function () {
    var sharks = this.get("sharks");
    var griffins = this.get("griffins");
    for (var i = 0; i < griffins.buys.length; i++) {
      if (griffins.buys[i].name == "wood") {
        griffins.buys[i].val = 500;
      }
    }
    this.baseGoldCost = this.defaultGoldCost;
    this.baseManpowerCost = this.defaultManpowerCost;
    for (var i = 0; i < sharks.sells.length; i++) {
      var sellResource = sharks.sells[i];
      if (sellResource["name"] == "science") {
        sellResource.name = "catnip";
        sellResource.value = 35000;
        sellResource.seasons = {
          spring: 0.2,
          summer: -0.05,
          autumn: 0.15,
          winter: 0.45,
        };
      }
    }
  },
  //------------ IDK, silly gimmickish stuff -----------
  unlockElders: function () {
    var elders = this.get("leviathans");
    if (elders.duration || !this.hasUnlockedRaces()) {
      //elder visits do not stack, and elders do not like being first
      return;
    }

    elders.unlocked = true;
    // 5 years + 1 year per energy unit
    elders.duration =
      this.game.calendar.daysPerSeason *
      this.game.calendar.seasonsPerYear *
      (5 + Math.floor(elders.energy));

    if (elders.autoPinned) {
      elders.pinned = true;
    }

    this.game.msg($I("trade.msg.elders"), "urgent", "elders");
  },

  onNewDay: function () {
    //nonRandomTrades is an anti-exploit mechanism
    //But if enough time elapses, it's safe to assume the player is not trying to exploit it.
    if (this.nonRandomResetDays > 0) {
      this.nonRandomResetDays--;
    } else {
      this.nonRandomTrades = 0;
    }

    this.updateSharkScribes();

    var elders = this.get("leviathans");
    if (elders.duration <= 0 && elders.unlocked) {
      elders.unlocked = false;
      elders.pinned = false;
      this.game.msg($I("trade.msg.elders.departed"), "notice", "elders");

      this.game.render();

      return;
    }
    if (elders.duration > 0) {
      elders.duration--;
    }
  },

  undo: function (data) {
    if (data.action == "buildEmbassy") {
      var props = {
        race: data.race,
      };
      props.controller = new classes.diplomacy.ui.EmbassyButtonController(
        this.game,
      );
      var model = props.controller.fetchModel(props);
      model.refundPercentage = 1.0; //full refund for undo
      props.controller.sellInternal(
        model,
        model.metadata.val - data.val,
        false /*requireSellLink*/,
      );

      this.triggerOnEmbassyCountChanged();
    } else if (data.action == "trade") {
      //The player can only undo the trade if they haven't spent any of the resources gained this way.
      //If they cannot return the merchandise, they cannot get a refund.
      var canUndo = true;
      for (var resName in data.resGained) {
        var required = data.resGained[resName];
        var have = this.game.resPool.get(resName).value;
        if (have < required) {
          this.game.msg(
            $I("trade.undo.missing", [this.game.resPool.get(resName).title]),
            "alert",
            "undo",
            true /*noBullet*/,
          );
          canUndo = false;
        }
      }
      if (!canUndo) {
        return;
      }
      //Else, we have determined that it is valid to undo this trade.
      for (var resName in data.resGained) {
        //Un-gain trade resources
        this.game.resPool.addResEvent(resName, -data.resGained[resName]);
      }
      for (var resName in data.resSpent) {
        //Un-spend the requirements
        this.game.resPool.addResEvent(resName, data.resSpent[resName]);
      }
      this.nonRandomTrades += data.val; //Prevent exploiting RNG
      this.nonRandomResetDays = 45; //After some real-life time (45 game-days = 90 IRL-sec) has passed, reset the anti-exploit mechanism
    }
  },

  //Some unlocks require embassies.
  //Some upgrades care about the number of embassies there are.
  //Call this function to recalculate this, as needed:
  triggerOnEmbassyCountChanged: function () {
    this.game.upgrade({
      jobs: ["ambassador"],
      policies: [
        "lizardRelationsDiplomats",
        "nagaRelationsArchitects",
        "spiderRelationsGeologists",
      ],
    });
    this.game.science.unlockRelations();
    this.game.ui.render();
  },

  /**
   * Call this function when performing a trade (one or multiple).
   * This function decides how many of those trades fall into these 3 categories:
   * 	* Failed (because the {race} hate you for no reason)
   * 	* Normal
   * 	* Bonus (because the {race} think your kittens are adorable :3)
   * This function has no side effects (the calling function is expected to handle those).
   * @param standing number	Encodes how much the {race} like you.
   *                       	If less than 0, trades have a chance to fail.  For example, -0.2 means 20% chance of failure.
   *                       	If exactly 0, trades are always normal.
   *                       	If greater than 0, trades have a chance to grant bonus resources.  For example, 0.15 means 15% chance of bonus resources.
   * @param numTrades number	The total number of trades we're going to do.  It's expected to be a nonnegative integer.
   * @param nonRandom number	The number of trades suffering from a "non-random" penalty.  (Usually 0, but sometimes positive.)
   *                        	These ones ignore randomness & always pick the worst option when given a choice.
   * @return an object with 3 numeric fields: failed, normal, bonus
   */
  calculateFailedNormalBonusTrades: function (standing, numTrades, nonRandom) {
    var tradeResults = { failed: 0, normal: 0, bonus: 0 };
    //Validate inputs
    if (
      typeof standing !== "number" ||
      typeof numTrades !== "number" ||
      typeof nonRandom !== "number"
    ) {
      console.error(
        "Error in calculateFailedNormalBonusTrades: Parameter was of wrong type (requires 3 numbers).",
      );
      return tradeResults;
    }
    if (numTrades < 0 || nonRandom < 0) {
      console.error(
        "Error in calculateFailedNormalBonusTrades: numTrades & nonRandom must be nonnegative.",
      );
      //Ideally, they should also be integers, but I'm too lazy to check that now.
      return tradeResults;
    }

    if (standing < 0) {
      //We have a chance to fail some trades!
      tradeResults.failed = Math.min(nonRandom, numTrades); //The first nonRandom are guaranteed to fail
      var randomEligible = Math.max(numTrades - nonRandom, 0); //Use randomness for the remaining
      tradeResults.failed += this.game.math.binominalRandomInteger(
        randomEligible,
        -standing,
      ); //Roll
      tradeResults.normal = numTrades - tradeResults.failed; //If a trade didn't fail, then it was normal.
    } else if (standing > 0) {
      //We have a chance to have some bonus trades!  :3 are cute, after all
      if (standing >= 1) {
        //All trades are guaranteed to have bonuses
        tradeResults.bonus = numTrades;
      } else {
        //Use randomness
        var randomEligible = Math.max(numTrades - nonRandom, 0); //Randomness is for non-nonRandom trades only
        tradeResults.bonus = this.game.math.binominalRandomInteger(
          randomEligible,
          standing,
        ); //Roll
        tradeResults.normal = numTrades - tradeResults.bonus; //If a trade isn't bonus, then it's normal
      }
    } else {
      //standing is exactly equal to 0
      //Trades will not ever fail or have bonuses.  There is no need for randomness.
      tradeResults.normal = numTrades;
    }
    //Verify that things add up:
    if (
      tradeResults.failed + tradeResults.normal + tradeResults.bonus !=
      numTrades
    ) {
      console.error(
        "Error in calculateFailedNormalBonusTrades: Something didn't add up correctly!",
      );
    }
    return tradeResults;
  },

  tradeImpl: function (race, totalTradeAmount) {
    // BSK early unlocks!
    if (this.game.ironWill && this.game.challenges.isActive("blackSky")) {
      if (race.name == "griffins") {
        this.game.resPool.get("iron").unlocked = true;
      }
      if (race.name == "sharks") {
        this.game.resPool.get("science").unlocked = true;
      }
    }

    if (race.unlocks) {
      this.game.unlock(race.unlocks);
    }
    var printMessages = totalTradeAmount == 1;

    //Decide how many of these trades fail (because they hate us) or give bonus resources (because we're adorable)
    var tradeResults = this.calculateFailedNormalBonusTrades(
      this.getFinalStanding(race),
      totalTradeAmount,
      this.nonRandomTrades,
    );
    //If there are failures, they may have been caused by nonRandomTrades.
    this.nonRandomTrades = Math.max(
      this.nonRandomTrades - tradeResults.failed,
      0,
    );
    var normalTradeAmount = tradeResults.normal;
    var bonusTradeAmount = tradeResults.bonus;
    var successfullTradeAmount = normalTradeAmount + bonusTradeAmount;

    if (successfullTradeAmount == 0) {
      if (printMessages) {
        this.game.msg(
          $I("trade.msg.trade.failure", [race.title]),
          null,
          "trade",
        );
      }
      return;
    }

    // at most 1 year + 1 season per energy unit
    race.duration = Math.min(
      race.duration,
      this.game.calendar.daysPerSeason *
        (this.game.calendar.seasonsPerYear + Math.floor(race.energy)),
    );

    if (bonusTradeAmount > 0) {
      if (printMessages) {
        this.game.msg(
          $I("trade.msg.trade.success", [race.title]),
          null,
          "trade",
        );
      }
    }

    var boughtResources = {};
    var tradeVolume = this.getTradeVolume();
    var tradeRatio =
      1 +
      this.game.diplomacy.getTradeRatio() +
      this.game.diplomacy.calculateTradeBonusFromPolicies(
        race.name,
        this.game,
      ) +
      this.calculateTradeBonusFromChallenges(this.game);
    var raceRatio = 1 + race.energy * 0.02;
    var currentSeason = this.game.calendar.getCurSeason().name;

    for (var i = 0; i < race.sells.length; i++) {
      var sellResource = race.sells[i];
      var tradeChance = this.getResourceTradeChance(sellResource, race);
      if (tradeChance == 0) {
        continue;
      }

      var eligibleForResNormal = normalTradeAmount;
      var eligibleForResBonus = bonusTradeAmount;
      //If a trade isn't guaranteed (i.e. if there's randomness), a non-random trade will NEVER get it.
      //Non-random trades should take away from normal trades first, then bonus ones, in that order.
      //Non-random trades will NEVER take away from something that's guaranteed
      if (tradeChance < 1 && this.nonRandomTrades) {
        eligibleForResNormal = Math.max(
          normalTradeAmount - this.nonRandomTrades,
          0,
        );
        eligibleForResBonus = Math.max(
          bonusTradeAmount -
            Math.max(this.nonRandomTrades - normalTradeAmount, 0),
          0,
        );
      }

      //Roll the dice to see how many pass the tradeChance:
      var resourcePassedNormalTradeAmount =
        this.game.math.binominalRandomInteger(
          eligibleForResNormal,
          tradeChance,
        );
      var resourcePassedBonusTradeAmount =
        this.game.math.binominalRandomInteger(eligibleForResBonus, tradeChance);

      if (
        resourcePassedNormalTradeAmount + resourcePassedBonusTradeAmount ==
        0
      ) {
        continue;
      }

      //Theoretically, we could make non-random trades always give the lowest possible amount...
      // ...but I don't care about that enough to program in the logic for that to happen.
      var fuzzedNormalAmount = this._fuzzGainedAmount(
        resourcePassedNormalTradeAmount,
        sellResource.width,
      );
      var fuzzedBonusAmount = this._fuzzGainedAmount(
        resourcePassedBonusTradeAmount,
        sellResource.width,
      );
      var resourceSeasonTradeRatio =
        1 + (sellResource.seasons ? sellResource.seasons[currentSeason] : 0);
      boughtResources[sellResource.name] =
        (fuzzedNormalAmount + fuzzedBonusAmount * 1.25) *
        sellResource.value *
        tradeRatio *
        raceRatio *
        resourceSeasonTradeRatio *
        tradeVolume;
    }

    //-------------------- 35% chance to get spice + 1% per embassy lvl ------------------
    var spiceChance = this.getSpiceTradeChance(race);
    var eligibleForSpice = successfullTradeAmount;
    if (spiceChance < 1 && this.nonRandomTrades) {
      //Non-random trades won't give spice unless it's guaranteed
      eligibleForSpice = Math.max(
        successfullTradeAmount - this.nonRandomTrades,
        0,
      );
    }
    var spiceTradeAmount = this.game.math.binominalRandomInteger(
      eligibleForSpice,
      spiceChance,
    );
    boughtResources["spice"] =
      25 * spiceTradeAmount +
      50 * tradeRatio * this.game.math.irwinHallRandom(spiceTradeAmount);
    if (spiceChance > 1) {
      //Past 100% chance, additional embassies increase amount of spice gained.
      boughtResources["spice"] *= spiceChance; //e.g. 150% chance -> guaranteed ×1.5 spice
    }

    //-------------- 10% chance to get blueprint ---------------
    var blueprintTradeChance = this.getBlueprintTradeChance(race);
    var eligibleForBlueprint = successfullTradeAmount;
    if (blueprintTradeChance < 1 && this.nonRandomTrades) {
      //Non-random trades won't give blueprints unless it's guaranteed
      eligibleForBlueprint = Math.max(
        successfullTradeAmount - this.nonRandomTrades,
        0,
      );
    }
    boughtResources["blueprint"] = Math.floor(
      this.game.math.binominalRandomInteger(
        eligibleForBlueprint,
        blueprintTradeChance,
      ),
    );

    //-------------- 15% + 0.35% chance per ship to get titanium ---------------
    if (race.name == "zebras") {
      var shipAmount = this.game.resPool.get("ship").value;
      var zebraRelationModifierTitanium =
        this.game.getEffect("zebraRelationModifier") *
        this.game.bld.getBuildingExt("tradepost").meta.effects["tradeRatio"];
      var titaniumTradeChance = 0.15 + shipAmount * 0.0035;
      var eligibleForTitanium = successfullTradeAmount;
      if (titaniumTradeChance < 1 && this.nonRandomTrades) {
        //Non-random trades won't give titanium unless it's guaranteed
        eligibleForTitanium = Math.max(
          successfullTradeAmount - this.nonRandomTrades,
          0,
        );
      }
      boughtResources["titanium"] =
        (1.5 + shipAmount * 0.03) *
        (1 + zebraRelationModifierTitanium) *
        tradeVolume *
        this.game.math.binominalRandomInteger(
          eligibleForTitanium,
          titaniumTradeChance,
        );
    }

    //Update Trade Stats
    this.game.stats.getStat("totalTrades").val = Math.min(
      this.game.stats.getStat("totalTrades").val + successfullTradeAmount,
      Number.MAX_VALUE,
    );
    this.game.stats.getStatCurrent("totalTrades").val += successfullTradeAmount;

    //Consume non-random trades:
    this.nonRandomTrades = Math.max(
      this.nonRandomTrades - successfullTradeAmount,
      0,
    );

    var undo = this.game.registerUndoChange();
    var resSpent = {
      manpower: this.getManpowerCost() * totalTradeAmount,
      gold: this.getGoldCost() * totalTradeAmount,
    };
    resSpent[race.buys[0].name] =
      race.buys[0].val * totalTradeAmount * tradeVolume;
    undo.addEvent(
      this.id,
      {
        action: "trade",
        val: totalTradeAmount,
        resSpent: resSpent,
        resGained: boughtResources,
      },
      $I("ui.undo.diplomacy.trade", [
        this.game.getDisplayValueExt(totalTradeAmount),
        race.title,
      ]),
    );

    return boughtResources;
  },

  _fuzzGainedAmount: function (amount, width) {
    return (
      amount + width * (this.game.math.irwinHallRandom(amount) - amount / 2)
    );
  },

  getManpowerCost: function () {
    var manpowerCost =
      this.baseManpowerCost - this.game.getEffect("tradeCatpowerDiscount");
    if (this.game.challenges.isActive("postApocalypse")) {
      manpowerCost *= 1 + this.game.bld.getPollutionLevel();
    }
    return manpowerCost < 0 ? 0 : manpowerCost;
  },

  getGoldCost: function () {
    var goldCost = this.baseGoldCost - this.game.getEffect("tradeGoldDiscount");
    if (this.game.challenges.isActive("postApocalypse")) {
      goldCost *= 1 + this.game.bld.getPollutionLevel();
    }
    return goldCost < 0 ? 0 : goldCost;
  },

  //Trade volume is a multiplier to the race.buys & race.sells arrays.
  //It also affects titanium gained from trading with Zebras.
  //Does not affect special rare resources gained (blueprint, spice).
  //Note that this function returns 1 by default (with no modifiers active), unlike other ratio calculations that return 0 by default.
  getTradeVolume: function () {
    return (
      (1 + this.game.getEffect("tradeVolume")) *
      (1 + this.getAmbassadorEffect("tradeVolume"))
    );
  },

  trade: function (race) {
    this.gainTradeRes(this.tradeImpl(race, 1), 1);
  },

  tradeMultiple: function (race, amt) {
    //------------ safety measure ----------------
    if (!this.hasMultipleResources(race, amt)) {
      return;
    }

    //-------------- pay prices ------------------
    var manpowerCost = this.getManpowerCost();
    var goldCost = this.getGoldCost();
    this.game.resPool.addResEvent("manpower", -manpowerCost * amt);
    this.game.resPool.addResEvent("gold", -goldCost * amt);
    this.game.resPool.addResEvent(
      race.buys[0].name,
      -race.buys[0].val * amt * this.getTradeVolume(),
    );

    //---------- calculate yield -----------------
    this.gainTradeRes(this.tradeImpl(race, amt), amt);
  },

  hasMultipleResources: function (race, amt) {
    return (
      this.game.resPool.get("gold").value >= this.getGoldCost() * amt &&
      this.game.resPool.get("manpower").value >= this.getManpowerCost() * amt &&
      this.game.resPool.get(race.buys[0].name).value >=
        race.buys[0].val * amt * this.getTradeVolume()
    );
  },

  tradeAll: function (race) {
    this.tradeMultiple(race, this.getMaxTradeAmt(race));
  },

  /**
   * Prints a formatted output of a trade results based on a resource map
   */
  gainTradeRes: function (yieldResTotal, amtTrade) {
    if (yieldResTotal) {
      var output = false;
      for (var res in yieldResTotal) {
        var amt = this.game.resPool.addResEvent(res, yieldResTotal[res]);
        if (amt > 0) {
          var resPool = this.game.resPool.get(res);
          var name = resPool.title || res;
          var msg = $I("trade.msg.resources", [
            this.game.getDisplayValueExt(amt),
            name,
          ]);
          var type = null;
          if (res == "titanium" || res == "blueprint" || res == "relic") {
            msg += "!";
            type = "notice";
          }
          this.game.msg(msg, type, "trade", true);
          output = true;
        }
      }

      if (!output) {
        this.game.msg($I("trade.msg.trade.empty"), null, "trade", true);
      }
      this.game.msg(
        $I("trade.msg.trade.caravan", [this.game.getDisplayValueExt(amtTrade)]),
        null,
        "trade",
      );
    }
  },

  getMaxTradeAmt: function (race) {
    var manpowerCost = this.getManpowerCost();
    var goldCost = this.getGoldCost();

    var amt = [
      Math.floor(this.game.resPool.get("gold").value / Math.max(goldCost, 1)),
      Math.floor(
        this.game.resPool.get("manpower").value / Math.max(manpowerCost, 1),
      ),
      Math.floor(
        this.game.resPool.get(race.buys[0].name).value /
          (race.buys[0].val * this.getTradeVolume()),
      ),
    ];

    amt[0] += goldCost > 0 ? 0 : Number.MAX_VALUE;
    amt[1] += manpowerCost > 0 ? 0 : Number.MAX_VALUE;

    var min = Number.MAX_VALUE;
    for (var i = 0; i < amt.length; i++) {
      if (min > amt[i]) {
        min = amt[i];
      }
    }

    if (min == Number.MAX_VALUE || min == 0) {
      return;
    }
    return min;
  },
  //Returns a number representing that race's attitude towards the player,
  // taking into account all policies, effects, etc.
  getFinalStanding: function (race) {
    var bonusStanding =
      this.game.getEffect("standingRatio") +
      this.calculateStandingFromPolicies(race.name, this.game);
    if (race.standing < 0) {
      //We can make hostile races neutral, but that's the limit
      return Math.min(race.standing + bonusStanding, 0);
    } else if (race.standing == 0) {
      if (this.game.science.getPolicy("lizardRelationsDiplomats").researched) {
        bonusStanding +=
          race.embassyLevel * this.game.getEffect("neutralRaceEmbassyStanding");
        //Need 25% or more to reach friendly relations
        return Math.max((bonusStanding - 0.25) / 3, 0);
      }
      //Else, neutral races are not affected at all
      return 0;
    } else {
      //For friendly races, bonuses are only half as effective
      return race.standing + bonusStanding / 2;
    }
  },
  getBlueprintTradeChance: function (race) {
    var retVal = 0.1 + this.getAmbassadorEffect("tradeBlueprintChance");
    if (race.name == "nagas") {
      retVal += this.game.getEffect("nagaBlueprintTradeChance");
    }
    return retVal;
  },
  //Spice is a unique resource in that if the chance exceeds 100%, it'll act as a multiplier to spice gain amounts.
  //No other resource acts in this way.
  getSpiceTradeChance: function (race) {
    var embassyEffect = this.game.ironWill ? 0.0025 : 0.01;
    var baseChance = 0.35 + this.getAmbassadorEffect("tradeSpiceChance");
    return (
      baseChance *
      (1 + (race.embassyPrices ? race.embassyLevel * embassyEffect : 0))
    );
  },
  getResourceTradeChance: function (sellResourceOpts, race) {
    var embassyEffect = this.game.ironWill ? 0.0025 : 0.01;
    //you must be this tall to trade this rare resource
    if (!this.game.diplomacy.isValidTrade(sellResourceOpts, race)) {
      return 0;
    }
    var baseChance =
      sellResourceOpts.chance +
      this.getAmbassadorEffect("tradeNormalResChance");
    if (baseChance <= 0) {
      //This way we can have resources with a negative chance in sellResourceOpts, & only Ambassadors can unlock them.
      return 0;
    }
    //Else, chance is based on embassy level:
    return (
      baseChance *
      (1 +
        (race.embassyPrices
          ? this.game.getLimitedDR(
              race.embassyLevel * embassyEffect,
              0.75 + this.getAmbassadorEffect("embassyEffectCap"),
            )
          : 0))
    );
  },
  getMarkerCap: function () {
    return Math.floor(
      (this.game.religion.getZU("marker").getEffectiveValue(this.game) * 5 +
        5) *
        (1 + this.game.getEffect("leviathansEnergyModifier")),
    );
  },
  feedElders: function (amtRequested) {
    var ncorns = this.game.resPool.get("necrocorn");
    var elders = this.game.diplomacy.get("leviathans");
    var cleanRequest = Math.max(amtRequested, 1) || 1;
    var amt = Math.floor(Math.min(cleanRequest, ncorns.value));
    if (amt > 0) {
      var efficiency = 1 + this.game.getEffect("feedEldersEfficiencyRatio");
      elders.energy += amt * efficiency;

      var markerCap = this.game.diplomacy.getMarkerCap();

      if (elders.energy > markerCap) {
        elders.energy = markerCap;
      }

      if (this.game.getFeatureFlag("UNICORN_TEARS_CHALLENGE")) {
        var chall = this.game.challenges.getChallenge("unicornTears");
        if (elders.energy >= chall.leviEnergyToUnlock) {
          chall.unlocked = true;
        }
      }

      ncorns.value -= amt;
      this.game.msg($I("trade.msg.elders.pleased"), "notice");
    } else {
      ncorns.value = 0;
      this.game.msg($I("trade.msg.elders.displeased"), "notice");
      elders.duration = 0;
    }
  },

  buyBcoin: function () {
    var amt =
      this.game.resPool.get("relic").value /
      this.game.calendar.getCryptoPrice();
    amt = this.game.resPool.addResEvent("blackcoin", amt);
    this.game.resPool.get("relic").value = 0;
    this.game.msg(
      $I("trade.bcoin.buy.msg", [this.game.getDisplayValueExt(amt)]),
      "",
      "blackcoin",
    );
  },

  //isHodl settles the sale at the pre-switch price, see getCryptoPrice
  /** @this {DiplomacyManager} */
  sellBcoin: function (isHodl) {
    var amt =
      this.game.resPool.get("blackcoin").value *
      this.game.calendar.getCryptoPrice(isHodl);
    var amt = this.game.resPool.addResEvent("relic", amt);
    this.game.resPool.get("blackcoin").value = 0;
    (this.game.msg(
      $I("trade.bcoin.sell.msg", [this.game.getDisplayValueExt(amt)]),
    ),
      "",
      "blackcoin");
  },

  unlockAll: function () {
    for (var i in this.races) {
      this.races[i].unlocked = true;
    }
    this.get("leviathans").duration = 10000;
    this.game.msg("All trade partners are unlocked");
  },
  calculatePhantomTradeposts: function (raceName, game) {
    var phantomTradeposts = 0;
    phantomTradeposts += game.getEffect("globalRelationsBonus");
    if (raceName == "zebras") {
      phantomTradeposts += game.getEffect("zebraRelationModifier");
    } else {
      phantomTradeposts += game.getEffect("nonZebraRelationModifier");
    }
    return phantomTradeposts;
  },
  calculateStandingFromPolicies: function (raceName, game) {
    var tradepostStandingRatio =
      game.bld.getBuildingExt("tradepost").meta.effects["standingRatio"];
    var phantomTradeposts = game.diplomacy.calculatePhantomTradeposts(
      raceName,
      game,
    );
    return phantomTradeposts * tradepostStandingRatio;
  },
  calculateTradeBonusFromPolicies: function (raceName, game) {
    var tradepostsTradeRatio =
      game.bld.getBuildingExt("tradepost").meta.effects["tradeRatio"];
    var phantomTradeposts = game.diplomacy.calculatePhantomTradeposts(
      raceName,
      game,
    );

    // Apply effects from sharkRelationsMerchants policy.
    var trades = game.stats.getStatCurrent("totalTrades").val;
    var merchantBonus = Math.min(
      Math.round((Math.log10(Math.max(trades, 100)) - 1) * 3) / 100,
      0.3,
    );
    var merchantPolicy = game.science.getPolicy("sharkRelationsMerchants");
    merchantPolicy.lastCalculatedBonus = merchantBonus;
    var sharkRelationsMerchantsBonus = merchantPolicy.researched
      ? merchantBonus
      : 0;

    return (
      sharkRelationsMerchantsBonus + phantomTradeposts * tradepostsTradeRatio
    );
  },
  calculateTradeBonusFromChallenges: function (game) {
    var pacifism = game.challenges.getChallenge("pacifism");
    return pacifism.getTradeBonusEffect
      ? pacifism.getTradeBonusEffect(game)
      : 0;
  },
});

class CrashBcoinButtonController
  extends com.nuclearunicorn.game.ui.ButtonController
{
  defaults() {
    const result = super.defaults();
    result.hasResourceHover = true;
    result.simplePrices = true;
    result.tooltipNameMobile = true;

    return result;
  }

  getName(_model) {
    return $I("trade.bcoin.crash");
  }

  getDescription(_model) {
    return $I("trade.bcoin.crash.desc");
  }

  updateEnabled(model) {
    super.updateEnabled(model);
    model.enabled &&= this.game.calendar.getCryptoPrice() > 550;
  }

  fetchExtendedModel(model) {
    model.prices = this.getPrices();
    super.fetchExtendedModel(model);
  }

  getPrices() {
    // 0.25 TC/trade × 0.98 trade probability / (5000 UO/trade) × 0.007 UO/tick × 1.75 microwarp bonus × 5 ticks/s × 800 s/year
    let tcPerStandardYear =
      0.002401 * this.game.space.getBuilding("moonOutpost").val;
    tcPerStandardYear *=
      1 +
      this.game.space.getBuilding("spaceElevator").val * 0.01 +
      this.game.space.getBuilding("orbitalArray").val * 0.02;
    tcPerStandardYear *= 1 + this.game.bld.get("factory").val * 0.045;
    tcPerStandardYear *=
      1.03 +
      this.game.getEffect("tradeRatio") +
      this.game.prestige.getBurnedParagonRatio() * 0.03;
    tcPerStandardYear *=
      1 + this.game.diplomacy.get("leviathans").energy * 0.02;

    const ticksPerYear =
      this.game.calendar.ticksPerDay *
      this.game.calendar.daysPerSeason *
      this.game.calendar.seasonsPerYear;
    // (1 × 2.4 [Redmoon] + 1 × 0.9 [Charon] + 8 × 1 [others]) / 10
    const tcPerTick_phase0 = (1.13 * tcPerStandardYear) / ticksPerYear;
    const tcPerTick_phase1 = (2.4 * tcPerStandardYear - 9) / ticksPerYear;

    const heatPerShatter = this.game.challenges.getChallenge("1000Years")
      .researched
      ? 5
      : 10;
    const tcPerSkip =
      1.13 *
      tcPerStandardYear *
      this.game.getEffect("shatterTCGain") *
      (1 + this.game.getEffect("rrRatio"));
    const tcPerShatter = (1 + heatPerShatter / 100) * tcPerSkip - 1;
    const tcPerTick_phase2 =
      tcPerTick_phase0 +
      (tcPerShatter / heatPerShatter) * this.game.getEffect("heatPerTick");

    const tcPerTick = Math.max(
      tcPerTick_phase0,
      tcPerTick_phase1,
      tcPerTick_phase2,
    );
    // 10 ticks/day / (1.2499270834635280e-6 logInc/day), see calendar.js
    const ticksUntilNextNaturalCrash =
      8000466.693057134 * Math.log(1100 / this.game.calendar.getCryptoPrice());
    const tcBasePrice =
      Math.max(256, tcPerTick * ticksUntilNextNaturalCrash) / 8;
    const tcPrice = Math.pow(2, Math.ceil(Math.log(tcBasePrice) * Math.LOG2E));
    return [{ name: "timeCrystal", val: tcPrice }];
  }

  clickHandler(model, _event) {
    const numBcoins = this.game.resPool.get("blackcoin").value;
    let confirmMsg =
      numBcoins > 0
        ? $I("trade.bcoin.crash.confirmation.msg", [
            this.game.getDisplayValueExt(numBcoins),
          ])
        : $I("trade.bcoin.crash.confirmation.msg.alt");
    const tcPrice = model.prices[0].val;
    if (tcPrice >= 0.01 * this.game.resPool.get("timeCrystal").value) {
      confirmMsg += "\n" + $I("trade.bcoin.crash.confirmation.tcCost");
    }
    const crash = () => {
      this.game.calendar.correctCryptoPrice();
    };
    if (this.game.opts.noConfirm) {
      crash();
      return;
    }
    this.game.ui.confirm(
      $I("trade.bcoin.crash.confirmation.title"),
      confirmMsg,
      crash,
    );
  }
}

registerClass(
  "com.nuclearunicorn.game.ui.CrashBcoinButtonController",
  CrashBcoinButtonController,
);

/** -------------------------------------
 * 			Bcoin Trade Button
 ----------------------------------------- */

class BcoinTradeButtonController
  extends com.nuclearunicorn.game.ui.ButtonController
{
  getName(model) {
    return $I("trade.bcoin." + model.options.trade);
  }

  getDescription(model) {
    return $I("trade.bcoin." + model.options.trade + ".desc");
  }

  clickHandler(model, _event) {
    if (model.options.trade == "sell") {
      this.game.diplomacy.sellBcoin();
      return;
    }
    this.game.diplomacy.buyBcoin();
  }
}

registerClass(
  "classes.diplomacy.ui.BcoinTradeButtonController",
  BcoinTradeButtonController,
);

/** -------------------------------------
 * 			Trade Button
 ----------------------------------------- */

class TradeButtonController
  extends com.nuclearunicorn.game.ui.ButtonController
{
  defaults() {
    const result = super.defaults();
    result.hasResourceHover = true;
    result.simplePrices = false;
    return result;
  }

  getName(_model) {
    return $I("trade.send.caravan");
  }

  getDescription(_model) {
    return $I("trade.send.caravan.desc");
  }

  getPrices(model) {
    const race = model.options.race;
    const tradeVolume = this.game.diplomacy.getTradeVolume();
    return [
      { name: "manpower", val: this.game.diplomacy.getManpowerCost() },
      { name: "gold", val: this.game.diplomacy.getGoldCost() },
      ...race.buys.map((b) => ({
        name: b.name,
        val: b.val * tradeVolume,
      })),
    ];
  }

  clickHandler(model, _event) {
    this.game.diplomacy.trade(model.options.race);
  }

  fetchModel(options) {
    const model = super.fetchModel(options);
    model.allLink = this._newLink(model, 1, 1);
    model.halfLink = this._newLink(model, 2, 50);
    model.fifthLink = this._newLink(model, 5, 25);
    return model;
  }

  getLinks(model) {
    return [model.allLink, model.halfLink, model.fifthLink];
  }

  _newLink(model, divider, visibleAmt) {
    const race = model.options.race;
    const tradeMax = this.game.diplomacy.getMaxTradeAmt(race);
    const amt = tradeMax === undefined ? NaN : Math.floor(tradeMax / divider);
    const usePercentage =
      this.game.opts.usePercentageConsumptionValues === true;
    const showNonApplicable = this.game.opts.showNonApplicableButtons === true;
    const self = this;
    return {
      visible:
        divider == 1 ||
        showNonApplicable ||
        this.game.diplomacy.hasMultipleResources(race, visibleAmt),
      title:
        divider == 1
          ? $I("btn.all.minor")
          : usePercentage
            ? 100 / divider + "%"
            : "x" + this.game.diplomacy.getDisplayTradeValue(amt),
      tooltip:
        divider == 1 || usePercentage
          ? "x" + this.game.diplomacy.getDisplayTradeValue(amt)
          : 100 / divider + "%",
      handler: function () {
        if (divider == 1) {
          self.game.diplomacy.tradeAll(race);
          return;
        }
        self.game.diplomacy.tradeMultiple(race, amt);
      },
    };
  }
}

registerClass(
  "com.nuclearunicorn.game.ui.TradeButtonController",
  TradeButtonController,
);

/** -------------------------------------
 * 			Embassy Button
----------------------------------------- */

class EmbassyButtonController
  extends com.nuclearunicorn.game.ui.BuildingStackableBtnController
{
  defaults(...args) {
    const result = super.defaults(...args);
    result.simplePrices = false;
    return result;
  }

  //Since all embassies have the same name by default, that'd make the "cheapest embassy"
  // queued item really confusing to use.  So, we use use custom behavior to change the
  // displayed name of the embassy, but only for the tooltip of an item in the queue.
  initModel(options) {
    const model = super.initModel(options);
    model.tooltipName = Boolean(options.isInQueue);
    return model;
  }

  getEffects(model) {
    const scienceManager = this.game.science;
    const race = model.options.race;
    const lizardDiplomats = scienceManager.getPolicy(
      "lizardRelationsDiplomats",
    );
    const nagaArchitects = scienceManager.getPolicy("nagaRelationsArchitects");
    const spiderGeologists = scienceManager.getPolicy(
      "spiderRelationsGeologists",
    );

    //Build a table to hold total effects of all embassies from this race:
    const retVal = {};
    if (race.standing == 0 && lizardDiplomats.researched) {
      $.extend(true, retVal, {
        raceSpecificStanding:
          race.embassyLevel * this.game.getEffect("neutralRaceEmbassyStanding"),
      });
    }
    if (race.name == "nagas" && nagaArchitects.researched) {
      $.extend(true, retVal, nagaArchitects.effects);
    }
    if (race.name == "spiders" && spiderGeologists.researched) {
      $.extend(true, retVal, spiderGeologists.effects);
    }
    return retVal;
  }

  getTotalEffects(model) {
    //Force this to return a falsy value so the game uses normal getEffects() instead
    return undefined;
  }

  getMetadata(model) {
    if (!model.metaCached) {
      const race = model.options.race;
      model.metaCached = {
        label: model.isInQueue
          ? $I("trade.embassy.queue.item", [race.title])
          : $I("trade.embassy.label"),
        description: $I("trade.embassy.desc"),
        val: race.embassyLevel,
        on: race.embassyLevel,
      };
    }
    return model.metaCached;
  }

  getPrices(model) {
    const prices = dojo.clone(model.options.race.embassyPrices);
    const priceCoeficient = 1 - this.game.getEffect("embassyCostReduction");
    for (let i = 0; i < prices.length; i++) {
      prices[i].val *=
        priceCoeficient *
        Math.pow(
          1.15,
          model.options.race.embassyLevel +
            this.game.getEffect("embassyFakeBought"),
        );
    }
    return prices;
  }

  fetchModel(options) {
    const model = super.fetchModel(options);
    model.pinLink = this._newLink(model);
    return model;
  }

  getLinks(model) {
    return [model.pinLink];
  }

  _newLink(model) {
    const race = model.options.race;
    return {
      title: race.pinned ? "[v]" : "[ ]",
      tooltip: race.pinned
        ? $I("trade.embassy.pinned")
        : $I("trade.embassy.unpinned"),
      handler: function () {
        if (!race.embassyLevel) {
          return;
        }
        race.pinned = !race.pinned;
      },
    };
  }

  incrementValue(model) {
    super.incrementValue(model);
    model.options.race.embassyLevel++;
  }

  decrementValue(model) {
    super.decrementValue(model);
    model.options.race.embassyLevel--;
  }

  hasSellLink(model) {
    return false;
  }

  updateVisible(model) {
    model.visible = this.game.science.get("writing").researched;
  }

  buyItem(model, event) {
    //Fail if the race in question isn't unlocked yet:
    if (!model.options.race.unlocked) {
      return {
        itemBought: false,
        reason: "not-unlocked",
      };
    }
    //Fail if the prerequisite tech isn't researched:
    if (!this.game.science.get("writing").researched) {
      console.log(
        "Failed to buy embassy because embassies aren't unlocked yet.",
      );
      return {
        itemBought: false,
        reason: "not-unlocked",
      };
    }
    //Else, this embassy is unlocked, so proceed:
    return super.buyItem(model, event);
  }

  build(model, opts) {
    const counter = super.build(model, opts);
    if (!counter) {
      return; //Skip triggers & undo if nothing was built
    }

    this.game.diplomacy.triggerOnEmbassyCountChanged();

    const undo = this.game.registerUndoChange();
    undo.addEvent(
      this.game.diplomacy.id,
      {
        action: "buildEmbassy",
        race: model.options.race, //Reference to the race object
        val: counter,
      },
      counter == 1
        ? $I("ui.undo.diplomacy.build.one.embassy", [model.options.race.title])
        : $I("ui.undo.diplomacy.build.many.embassies", [
            counter,
            model.options.race.title,
          ]),
    );
  }
}

registerClass(
  "classes.diplomacy.ui.EmbassyButtonController",
  EmbassyButtonController,
);

/** -------------------------------------
 * 			Auto Pinned Button
 ----------------------------------------- */

class AutoPinnedButtonController
  extends com.nuclearunicorn.game.ui.ButtonController
{
  defaults(...args) {
    const result = super.defaults(...args);
    result.hasResourceHover = false;
    result.simplePrices = false;
    return result;
  }

  getName(_model) {
    const isAutoPinned = this.game.diplomacy.get("leviathans").autoPinned;
    return isAutoPinned
      ? $I("trade.autopinned.labelOn")
      : $I("trade.autopinned.labelOff");
  }

  getDescription(_model) {
    return $I("trade.autopinned.desc");
  }

  clickHandler(_model, _event) {
    const race = this.game.diplomacy.get("leviathans");
    race.autoPinned = !race.autoPinned;
  }

  fetchModel(options) {
    const model = super.fetchModel(options);
    model.pinLink = this._newLink();
    return model;
  }

  getLinks(model) {
    return [model.pinLink];
  }

  _newLink() {
    const race = this.game.diplomacy.get("leviathans");
    return {
      title: race.pinned ? "[v]" : "[ ]",
      tooltip: race.pinned
        ? $I("trade.embassy.pinned")
        : $I("trade.embassy.unpinned"),
      handler: function () {
        race.pinned = !race.pinned;
      },
    };
  }

  hasSellLink(_model) {
    return false;
  }

  updateVisible(model) {
    model.visible = true;
  }
}

registerClass(
  "classes.diplomacy.ui.AutoPinnedButtonController",
  AutoPinnedButtonController,
);

/** -------------------------------------
 * 			Feed Elders Button
 ----------------------------------------- */

class FeedEldersButtonController
  extends com.nuclearunicorn.game.ui.ButtonController
{
  getName(_model) {
    return $I("trade.msg.elders.feed");
  }

  getDescription(_model) {
    return $I("trade.msg.elders.feed.desc");
  }

  clickHandler(_model, event) {
    const batchSize = event.shiftKey
      ? 10000
      : event.ctrlKey || event.metaKey
        ? (this.game.opts.batchSize ?? 1)
        : 1;
    this.game.diplomacy.feedElders(batchSize);
  }
}

registerClass(
  "classes.diplomacy.ui.FeedEldersButtonController",
  FeedEldersButtonController,
);

/** -------------------------------------
 * 			Explore Button
 ----------------------------------------- */

class SendExplorersButtonController
  extends com.nuclearunicorn.game.ui.ButtonController
{
  defaults() {
    const result = super.defaults();
    result.hasResourceHover = true;
    result.simplePrices = false;
    return result;
  }

  getName(_model) {
    return $I("trade.send.explorers");
  }

  getDescription(_model) {
    return $I("trade.send.explorers.desc");
  }

  getPrices(_model) {
    return [{ name: "manpower", val: 1000 }];
  }

  clickHandler(_model, _event) {
    const dip = this.game.diplomacy;
    const race = dip.unlockRandomRace();

    if (race) {
      this.game.msg($I("trade.new.civ"), "notice");
    } else {
      let hint = "";
      if (!dip.get("nagas").unlocked) {
        hint = $I("trade.new.hint.nagas");
      } else if (!dip.get("zebras").unlocked) {
        hint = $I("trade.new.hint.zebras");
      } else if (!dip.get("spiders").unlocked) {
        hint = $I("trade.new.hint.spiders");
      } else if (!dip.get("dragons").unlocked) {
        hint = $I("trade.new.hint.dragons");
      } else {
        hint = $I("trade.new.hint.end"); //AHAHA NO
      }

      this.game.msg($I("trade.new.failure", [hint]));
      this.game.resPool.addResEvent("manpower", 950);
    }
    this.game.render();
  }
}

registerClass(
  "classes.trade.ui.SendExplorersButtonController",
  SendExplorersButtonController,
);

//==================================================================================
//									DIPLOMACY
//==================================================================================

class Diplomacy extends com.nuclearunicorn.game.ui.tab {
  render(container) {
    // The tab's content div persists across renders, so the root is
    // created once and reused.
    if (!this.reactRoot) {
      this.reactRoot = createRoot(container);
    }
    renderSync(this.reactRoot, $r(WTradeTab));
  }

  updateTab() {
    publish("ui/refreshTabNames", [this.game]);
  }
}

registerClass("com.nuclearunicorn.game.ui.tab.Diplomacy", Diplomacy);
