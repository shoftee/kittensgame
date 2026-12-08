import type { RowState } from "./row-state";

type ZigguratUpgradeState = RowState<
  ZigguratUpgradeMetadata,
  | "effectsPreDeficit"
  | "cashPreDeficitEffects"
  | "simpleEffectNames"
  | "prefixEffectNames"
>;

interface ZigguratUpgradeDef extends ZigguratUpgradeMetadata {
  calculateEffects?(self: ZigguratUpgradeState, game: GamePage): void;
  updateEffects?(self: ZigguratUpgradeState, game: GamePage): void;
}

interface ReligionUpgradeDef extends ReligionUpgradeMetadata {
  calculateEffects?(
    self: RowState<ReligionUpgradeMetadata>,
    game: GamePage,
  ): void;
}

interface TranscendenceUpgradeDef extends TranscendenceUpgradeMetadata {
  calculateEffects?(
    self: RowState<TranscendenceUpgradeMetadata>,
    game: GamePage,
  ): void;
}

class ReligionData {
  static createZigguratUpgrades(): ZigguratUpgradeDef[] {
    return [
      {
        name: "unicornTomb",
        label: $I("religion.zu.unicornTomb.label"),
        description: $I("religion.zu.unicornTomb.desc"),
        prices: [
          { name: "ivory", val: 500 },
          { name: "tears", val: 5 },
        ],
        priceRatio: 1.15,
        effects: {
          unicornsRatioReligion: 0.05,
          faithMax: 0,
          tearsMax: 0,
        },
        calculateEffects: function (self, game) {
          if (game.challenges.isActive("unicornTears")) {
            self.effects["tearsMax"] = 1;
            self.effects["faithMax"] = 0;
          } else {
            self.effects["tearsMax"] = 0;

            let faithMax = 0;
            if (game.challenges.getChallenge("unicornTears").researched) {
              //Challenge reward: max faith based on TT
              const tt = game.religion.transcendenceTier;
              if (tt < 1) {
                //Have some effect even if never transcended
                faithMax = 5;
              } else if (tt < 100) {
                //Superlinear growth
                faithMax = 5 + 3 * Math.pow(tt, 1.5);
              } else {
                //Set a reasonable limit
                faithMax = 3000;
              }
            }
            self.effects["faithMax"] =
              faithMax * 2; /*subject to balance changes*/
          }
        },
        unlocked: true,
        defaultUnlocked: true,
        unlocks: {
          zigguratUpgrades: ["ivoryTower"],
        },
      },
      {
        name: "ivoryTower",
        label: $I("religion.zu.ivoryTower.label"),
        description: $I("religion.zu.ivoryTower.desc"),
        prices: [
          { name: "ivory", val: 25000 },
          { name: "tears", val: 25 },
        ],
        priceRatio: 1.15,
        effects: {
          unicornsRatioReligion: 0.1,
          riftChance: 0.0005,
          tearsMax: 0,
        },
        calculateEffects: function (self, game) {
          if (game.challenges.isActive("unicornTears")) {
            self.effects["tearsMax"] = 20;
          } else {
            self.effects["tearsMax"] = 0;
          }
        },
        unlocked: false,
        defaultUnlocked: false,
        unlocks: {
          zigguratUpgrades: ["ivoryCitadel"],
        },
      },
      {
        name: "ivoryCitadel",
        label: $I("religion.zu.ivoryCitadel.label"),
        description: $I("religion.zu.ivoryCitadel.desc"),
        prices: [
          { name: "ivory", val: 50000 },
          { name: "tears", val: 50 },
        ],
        priceRatio: 1.15,
        effects: {
          unicornsRatioReligion: 0.25,
          ivoryMeteorChance: 0.0005,
          unicornsMax: 0,
          tearsMax: 0,
        },
        calculateEffects: function (self, game) {
          if (game.challenges.isActive("unicornTears")) {
            self.effects["unicornsMax"] = 2000;
            self.effects["tearsMax"] = 5;
          } else {
            self.effects["unicornsMax"] = 0;
            self.effects["tearsMax"] = 0;
          }
        },
        unlocked: false,
        defaultUnlocked: false,
        unlocks: {
          zigguratUpgrades: ["skyPalace"],
        },
      },
      {
        name: "skyPalace",
        label: $I("religion.zu.skyPalace.label"),
        description: $I("religion.zu.skyPalace.desc"),
        prices: [
          { name: "ivory", val: 125000 },
          { name: "tears", val: 500 },
          { name: "megalith", val: 5 },
        ],
        priceRatio: 1.15,
        effects: {
          goldMaxRatio: 0,
          unicornsRatioReligion: 0,
          alicornChance: 0,
          alicornPerTick: 0,
          ivoryMeteorRatio: 0,
          unicornsMax: 0,
          tearsMax: 0,
          alicornMax: 0,
        },
        calculateEffects: function (self, game) {
          const effects = {
            goldMaxRatio: 0.01,
            unicornsRatioReligion: 0.5,
            alicornChance: 0.0001,
            alicornPerTick: 0,
            ivoryMeteorRatio: 0.05,
            unicornsMax: 0,
            tearsMax: 0,
            alicornMax: 0,
          };
          //Alicornmancy effect: Production starts instantly; no need to wait for first descent.
          const hasAlicornmancy =
            game.prestige.getPerk("alicornmancy").researched;
          if (hasAlicornmancy || game.resPool.get("alicorn").value > 0) {
            effects["alicornPerTick"] = 0.00002;
          }
          if (game.challenges.isActive("unicornTears")) {
            effects["unicornsMax"] = 50;
            effects["tearsMax"] = 275;
            effects["alicornMax"] = 0.2;
          }
          self.effects = effects;
        },
        unlocked: false,
        defaultUnlocked: false,
        unlocks: {
          zigguratUpgrades: ["unicornUtopia"],
        },
      },
      {
        name: "unicornUtopia",
        label: $I("religion.zu.unicornUtopia.label"),
        description: $I("religion.zu.unicornUtopia.desc"),
        prices: [
          { name: "gold", val: 500 },
          { name: "ivory", val: 1000000 },
          { name: "tears", val: 5000 },
        ],
        priceRatio: 1.15,
        effects: {
          unicornsRatioReligion: 0,
          alicornChance: 0,
          alicornPerTick: 0,
          tcRefineRatio: 0,
          ivoryMeteorRatio: 0,
          unicornsMax: 0,
          tearsMax: 0,
          alicornMax: 0,
        },
        calculateEffects: function (self, game) {
          const effects = {
            unicornsRatioReligion: 2.5,
            alicornChance: 0.00015,
            alicornPerTick: 0,
            tcRefineRatio: 0.05,
            ivoryMeteorRatio: 0.15,
            unicornsMax: 0,
            tearsMax: 0,
            alicornMax: 0,
          };
          //Alicornmancy effect: Production starts instantly; no need to wait for first descent.
          const hasAlicornmancy =
            game.prestige.getPerk("alicornmancy").researched;
          if (hasAlicornmancy || game.resPool.get("alicorn").value > 0) {
            effects["alicornPerTick"] = 0.000025;
          }
          if (game.challenges.isActive("unicornTears")) {
            effects["unicornsMax"] = 5500;
            effects["tearsMax"] = 1800;
            effects["alicornMax"] = 0.6;
          }
          self.effects = effects;
        },
        unlocked: false,
        defaultUnlocked: false,
        unlocks: {
          zigguratUpgrades: ["sunspire"],
        },
        unlockScheme: {
          name: "unicorn",
          threshold: 1,
        },
      },
      {
        name: "sunspire",
        label: $I("religion.zu.sunspire.label"),

        //TODO: make SSPIRE make something really interesting
        description: $I("religion.zu.sunspire.desc"),
        prices: [
          { name: "gold", val: 1250 },
          { name: "ivory", val: 750000 },
          { name: "tears", val: 25000 },
        ],
        priceRatio: 1.15,
        effects: {
          unicornsRatioReligion: 0,
          alicornChance: 0,
          alicornPerTick: 0,
          tcRefineRatio: 0,
          ivoryMeteorRatio: 0,
          unicornsMaxRatio: 0,
          tearsMax: 0,
          alicornMax: 0,
        },
        calculateEffects: function (self, game) {
          const effects = {
            unicornsRatioReligion: 5,
            alicornChance: 0.0003,
            alicornPerTick: 0,
            tcRefineRatio: 0.1,
            ivoryMeteorRatio: 0.5,
            unicornsMaxRatio: 0,
            tearsMax: 0,
            alicornMax: 0,
          };
          //Alicornmancy effect: Production starts instantly; no need to wait for first descent.
          const hasAlicornmancy =
            game.prestige.getPerk("alicornmancy").researched;
          if (hasAlicornmancy || game.resPool.get("alicorn").value > 0) {
            effects["alicornPerTick"] = 0.00005;
          }
          if (game.challenges.isActive("unicornTears")) {
            effects["unicornsMaxRatio"] = 0.1;
            effects["tearsMax"] = 10000;
            effects["alicornMax"] = 1;
          }
          self.effects = effects;
        },
        unlocked: false,
        defaultUnlocked: false,
      },
      {
        name: "marker",
        label: $I("religion.zu.marker.label"),
        description: $I("religion.zu.marker.desc"),
        prices: [
          { name: "unobtainium", val: 2500 },
          { name: "spice", val: 50000 },
          { name: "tears", val: 5000 },
          { name: "megalith", val: 750 },
        ],
        priceRatio: 1.15,
        effects: {
          corruptionRatio: 0.000001,
        },
        calculateEffects: function (self, game) {
          self.effects["corruptionRatio"] =
            0.000001 * (1 + game.getEffect("corruptionBoostRatioChallenge")); //LDR specified in challenges.js

          // markers immediately unlock necrocorns, but only in UT challenge
          // (so that the necrocorn tooltip has a countdown to the end of the challenge).
          if (self.val > 0 && game.challenges.isActive("unicornTears")) {
            game.resPool.get("necrocorn").unlocked = true;
          }
        },
        unlocked: false,
        unlocks: {
          policies: ["siphoning", "feedingFrenzy", "upfrontPayment"],
        },
        getEffectiveValue: function (game) {
          return (
            (this.val as number) *
            (1 + game.getEffect("corruptionBoostRatioChallenge"))
          ); //LDR specified in challenges.js
        },
        flavor: $I("religion.zu.marker.flavor"),
      },
      {
        name: "unicornGraveyard",
        label: $I("religion.zu.unicornGraveyard.label"),
        description: $I("religion.zu.unicornGraveyard.desc"),
        prices: [
          { name: "necrocorn", val: 5 },
          { name: "megalith", val: 1000 },
        ],
        priceRatio: 1.15,
        effects: {
          cultureMaxRatioBonus: 0.01,
          blackLibraryBonus: 0.02,
        },
        unlocks: {
          zigguratUpgrades: ["unicornNecropolis"],
        },
        unlocked: false,
      },
      {
        name: "unicornNecropolis",
        label: $I("religion.zu.unicornNecropolis.label"),
        description: $I("religion.zu.unicornNecropolis.desc"),
        prices: [
          { name: "alicorn", val: 100 },
          { name: "necrocorn", val: 15 },
          { name: "void", val: 5 },
          { name: "megalith", val: 2500 },
        ],
        priceRatio: 1.15,
        effects: {
          corruptionBoostRatio: 0.1,
        },
        unlocked: false,
      },
      {
        name: "blackPyramid",
        label: $I("religion.zu.blackPyramid.label"),
        description: $I("religion.zu.blackPyramid.desc"),
        prices: [
          { name: "unobtainium", val: 5000 },
          { name: "spice", val: 150000 },
          { name: "sorrow", val: 5 },
          { name: "megalith", val: 2500 },
        ],
        priceRatio: 1.15,
        effectsPreDeficit: {},
        jammed: false,
        effects: {
          pyramidGlobalResourceRatio: 0,
          pyramidGlobalProductionRatio: 0,
          pyramidFaithRatio: 0,
          deficitRecoveryRatio: 0,
          blackLibraryBonus: 0,
          pyramidSpaceCompendiumRatio: 0,
          craftRatio: 0,
          UniversalKnowHow: 0,
          pyramidPerYearRatio: 0,
          timeRatio: 0,
        },
        simpleEffectNames: [
          "GlobalResourceRatio",
          "RecoveryRatio",
          "GlobalProductionRatio",
          "FaithRatio",
          "SpaceCompendiumRatio",
          "PerYearRatio",
        ],
        prefixEffectNames: ["craftRatio", "UniversalKnowHow", "timeRatio"],
        calculateEffects: function (self, game) {
          self.togglable = false;
          if (!game.getFeatureFlag("MAUSOLEUM_PACTS")) {
            for (const eff in self.effects) {
              self.effects[eff] = 0;
            }
            return;
          }
          const pacts = game.religion.pactsManager.pacts;
          for (let i = 0; i < pacts.length; i++) {
            if (pacts[i].updatePreDeficitEffects) {
              (
                pacts[i].updatePreDeficitEffects as NonNullable<
                  Pact["updatePreDeficitEffects"]
                >
              )(game);
            }
          }
        },
        cashPreDeficitEffects: function (game) {
          const transcendenceTierModifier = Math.max(
            game.religion.transcendenceTier - 24,
            1,
          );
          const self = game.religion.getZU(
            "blackPyramid",
          ) as ZigguratUpgradeState;
          for (const counter in self.simpleEffectNames) {
            self.effectsPreDeficit[
              "pyramid" + self.simpleEffectNames[Number(counter)]
            ] =
              game.getEffect("pact" + self.simpleEffectNames[Number(counter)]) *
              transcendenceTierModifier;
          }
          for (const counter in self.prefixEffectNames) {
            self.effectsPreDeficit[self.prefixEffectNames[Number(counter)]] =
              game.getEffect("pact" + self.prefixEffectNames[Number(counter)]) *
              transcendenceTierModifier;
          }
          self.effectsPreDeficit["deficitRecoveryRatio"] = game.getEffect(
            "pactDeficitRecoveryRatio",
          );

          const pactBlackLibraryBoost =
            game.getEffect("pactBlackLibraryBoost") * transcendenceTierModifier;
          const unicornGraveyard = game.religion.getZU("unicornGraveyard");
          self.effectsPreDeficit["blackLibraryBonus"] =
            pactBlackLibraryBoost *
            (unicornGraveyard.effects as Record<string, number>)[
              "blackLibraryBonus"
            ] *
            (1 + (unicornGraveyard.on as number));
        },
        updateEffects: function (self, game) {
          if (!self.jammed) {
            self.cashPreDeficitEffects(game);
            self.jammed = true;
          }
          self.effects["deficitRecoveryRatio"] =
            self.effectsPreDeficit["deficitRecoveryRatio"];
          //applying deficit
          const deficiteModifier =
            game.religion.pactsManager.getDebtPenaltyRatio();
          let existsDifference = false;
          //console.warn(deficiteModifier);
          for (const name in self.effectsPreDeficit) {
            if (name != "deficitRecoveryRatio") {
              const old = self.effects[name];
              self.effects[name] =
                self.effectsPreDeficit[name] * deficiteModifier;
              if (self.effects[name] != old) {
                existsDifference = true;
              }
            }
          }
          if (existsDifference) {
            publish("religion/zigguratUpgradeChanged", self.name);
          }
        },
        unlocked: false,
        flavor: $I("religion.zu.blackPyramid.flavor"),
        getEffectiveValue: function (game) {
          return (
            (this.val as number) +
            (game.challenges.getChallenge("blackSky").researched &&
            !game.challenges.isActive("blackSky")
              ? 1
              : 0)
          );
        },
      },
    ];
  }

  static createReligionUpgrades(): ReligionUpgradeDef[] {
    return [
      {
        name: "solarchant",
        label: $I("religion.ru.solarchant.label"),
        description: $I("religion.ru.solarchant.desc"),
        prices: [{ name: "faith", val: 100 }],
        faith: 150, //total faith required to unlock the upgrade
        effects: {
          faithRatioReligion: 0.1,
        },
        calculateEffects: function (self, game) {
          self.noStackable = game.religion.getRU("transcendence").on == 0;
        },
        noStackable: true,
        priceRatio: 2.5,
      },
      {
        name: "scholasticism",
        label: $I("religion.ru.scholasticism.label"),
        description: $I("religion.ru.scholasticism.desc"),
        prices: [{ name: "faith", val: 250 }],
        faith: 300,
        effects: {
          //none
        },
        calculateEffects: function (self, game) {
          self.noStackable = game.religion.getRU("transcendence").on == 0;
        },
        noStackable: true,
        priceRatio: 2.5,
        flavor: $I("religion.ru.scholasticism.flavor"),
      },
      {
        name: "goldenSpire",
        label: $I("religion.ru.goldenSpire.label"),
        description: $I("religion.ru.goldenSpire.desc"),
        prices: [
          { name: "gold", val: 150 },
          { name: "faith", val: 350 },
        ],
        faith: 500,
        effects: {
          //none
        },
        calculateEffects: function (self, game) {
          self.noStackable = game.religion.getRU("transcendence").on == 0;
        },
        noStackable: true,
        priceRatio: 2.5,
        flavor: $I("religion.ru.goldenSpire.flavor"),
      },
      {
        name: "sunAltar",
        label: $I("religion.ru.sunAltar.label"),
        description: $I("religion.ru.sunAltar.desc"),
        prices: [
          { name: "gold", val: 250 },
          { name: "faith", val: 500 },
        ],
        faith: 750,
        effects: {
          //none
        },
        calculateEffects: function (self, game) {
          self.noStackable = game.religion.getRU("transcendence").on == 0;
        },
        noStackable: true,
        priceRatio: 2.5,
      },
      {
        name: "stainedGlass",
        label: $I("religion.ru.stainedGlass.label"),
        description: $I("religion.ru.stainedGlass.desc"),
        prices: [
          { name: "gold", val: 250 },
          { name: "faith", val: 500 },
        ],
        faith: 750,
        effects: {
          //none
        },
        calculateEffects: function (self, game) {
          self.noStackable = game.religion.getRU("transcendence").on == 0;
        },
        noStackable: true,
        priceRatio: 2.5,
      },
      {
        name: "solarRevolution",
        label: $I("religion.ru.solarRevolution.label"),
        description: $I("religion.ru.solarRevolution.desc"),
        prices: [
          { name: "gold", val: 500 },
          { name: "faith", val: 750 },
        ],
        faith: 1000,
        effects: {
          solarRevolutionRatio: 0,
        },
        calculateEffects: function (self, game) {
          self.effects["solarRevolutionRatio"] =
            game.religion.getSolarRevolutionRatio();
        },
        noStackable: true,
      },
      {
        name: "basilica",
        label: $I("religion.ru.basilica.label"),
        description: $I("religion.ru.basilica.desc"),
        prices: [
          { name: "gold", val: 750 },
          { name: "faith", val: 1250 },
        ],
        faith: 10000,
        effects: {
          //none
        },
        calculateEffects: function (self, game) {
          self.noStackable = game.religion.getRU("transcendence").on == 0;
        },
        noStackable: true,
        priceRatio: 2.5,
      },
      {
        name: "templars",
        label: $I("religion.ru.templars.label"),
        description: $I("religion.ru.templars.desc"),
        prices: [
          { name: "gold", val: 3000 },
          { name: "faith", val: 3500 },
        ],
        faith: 75000,
        effects: {
          //none
        },
        calculateEffects: function (self, game) {
          self.noStackable = game.religion.getRU("transcendence").on == 0;
        },
        noStackable: true,
        priceRatio: 2.5,
      },
      {
        name: "apocripha",
        label: $I("religion.ru.apocripha.label"),
        description: $I("religion.ru.apocripha.desc"),
        prices: [
          { name: "gold", val: 5000 },
          { name: "faith", val: 5000 },
        ],
        faith: 100000,
        effects: {
          //none
        },
        noStackable: true,
      },
      {
        name: "transcendence",
        label: $I("religion.ru.transcendence.label"),
        description: $I("religion.ru.transcendence.desc"),
        prices: [
          { name: "gold", val: 7500 },
          { name: "faith", val: 7500 },
        ],
        faith: 125000,
        effects: {
          //none
        },
        noStackable: true,
      },
      {
        name: "frescoes",
        label: $I("religion.ru.frescoes.label"),
        description: $I("religion.ru.frescoes.desc"),
        prices: [
          { name: "gold", val: 5000 },
          { name: "faith", val: 4000 },
          { name: "spice", val: 8000 }, //Not affected by philosopher trait discount
        ],
        faith: 200000,
        calculateEffects: function (self, game) {
          self.noStackable = game.religion.getRU("transcendence").on == 0;
          self.description =
            $I("religion.ru.frescoes.desc") +
            (self.noStackable
              ? ""
              : "<br>" + $I("religion.ru.frescoes.desc.stackable"));
          const karma = game.resPool.get("karma").value;
          if (karma < 10) {
            //Add a hint telling the player how to gain some karma:
            self.description +=
              '<br><br><span class="genericWarning">' +
              (karma == 0
                ? $I("religion.ru.frescoes.desc.noKarma")
                : $I("religion.ru.frescoes.desc.lowKarma")) +
              "</span><br>" +
              $I("religion.ru.frescoes.desc.karmaHint");
          }
        },
        noStackable: true,
        priceRatio: 2.5,
        flavor: $I("religion.ru.frescoes.flavor"),
      },
    ];
  }

  static createTranscendenceUpgrades(): TranscendenceUpgradeDef[] {
    return [
      {
        name: "blackObelisk",
        label: $I("religion.tu.blackObelisk.label"),
        description: $I("religion.tu.blackObelisk.desc"),
        prices: [{ name: "relic", val: 100 }],
        tier: 1,
        priceRatio: 1.15,
        effects: {
          solarRevolutionLimit: 0.05,
        },
        calculateEffects: function (self, game) {
          self.effects["solarRevolutionLimit"] =
            0.05 * game.religion.transcendenceTier;
        },
        unlocked: false,
        flavor: $I("religion.tu.blackObelisk.flavor"),
      },
      {
        name: "blackNexus",
        label: $I("religion.tu.blackNexus.label"),
        description: $I("religion.tu.blackNexus.desc"),
        prices: [{ name: "relic", val: 5000 }],
        tier: 3,
        priceRatio: 1.15,
        effects: {
          relicRefineRatio: 1.0,
        },
        unlocked: false,
        flavor: $I("religion.tu.blackNexus.flavor"),
      },
      {
        name: "blackCore",
        label: $I("religion.tu.blackCore.label"),
        description: $I("religion.tu.blackCore.desc"),
        prices: [{ name: "relic", val: 10000 }],
        tier: 5,
        priceRatio: 1.15,
        effects: {
          blsLimit: 1,
        },
        unlocked: false,
        flavor: $I("religion.tu.blackCore.flavor"),
      },
      {
        name: "singularity",
        label: $I("religion.tu.singularity.label"),
        description: $I("religion.tu.singularity.desc"),
        prices: [{ name: "relic", val: 25000 }],
        tier: 7,
        priceRatio: 1.15,
        effects: {
          globalResourceRatio: 0.1,
        },
        unlocked: false,
        flavor: $I("religion.tu.singularity.flavor"),
      },
      {
        name: "blackLibrary",
        label: $I("religion.tu.blackLibrary.label"),
        description: $I("religion.tu.blackLibrary.desc"),
        prices: [{ name: "relic", val: 30000 }],
        tier: 9,
        priceRatio: 1.15,
        effects: {
          compendiaTTBoostRatio: 0.02,
        },
        unlocked: false,
        flavor: $I("religion.tu.blackLibrary.flavor"),
      },
      {
        name: "blackRadiance",
        label: $I("religion.tu.blackRadiance.label"),
        description: $I("religion.tu.blackRadiance.desc"),
        prices: [{ name: "relic", val: 37500 }],
        tier: 12,
        priceRatio: 1.15,
        effects: {
          blsCorruptionRatio: 0.0012,
        },
        unlocked: false,
        flavor: $I("religion.tu.blackRadiance.flavor"),
      },
      {
        name: "blazar",
        label: $I("religion.tu.blazar.label"),
        description: $I("religion.tu.blazar.desc"),
        prices: [{ name: "relic", val: 50000 }],
        tier: 15,
        priceRatio: 1.15,
        effects: {
          //Should at least improve impedance scaling by some value (5%? 10%). Probably something else
          timeRatio: 0.1,
          rrRatio: 0.02,
        },
        unlocks: {
          chronoforge: ["temporalPress"],
        },
        unlocked: false,
        flavor: $I("religion.tu.blazar.flavor"),
      },
      {
        name: "darkNova",
        label: $I("religion.tu.darkNova.label"),
        description: $I("religion.tu.darkNova.desc"),
        prices: [
          { name: "relic", val: 75000 },
          { name: "void", val: 7500 },
        ],
        tier: 20,
        priceRatio: 1.15,
        effects: {
          energyProductionRatio: 0.02,
        },
        unlocked: false,
        flavor: $I("religion.tu.darkNova.flavor"),
      },
      //pacts can go to the TT23
      {
        name: "mausoleum",
        label: $I("religion.tu.mausoleum.label"),
        description: $I("religion.tu.mausoleum.desc"),
        tier: 23,
        priceRatio: 1.15,
        prices: [
          { name: "relic", val: 50000 },
          { name: "void", val: 12500 },
          { name: "necrocorn", val: 10 },
        ],
        effects: {
          pactsAvailable: 1,
        },
        unlocked: false,
        unlocks: {
          pacts: [
            "pactOfCleansing",
            "pactOfDestruction",
            "pactOfExtermination",
            "pactOfPurity",
            "pactOfArcane",
            "pactOfChronicler",
          ],
          policies: ["siphoning", "feedingFrenzy", "upfrontPayment"],
        },
        calculateEffects: function (self, game) {
          if (!game.getFeatureFlag("MAUSOLEUM_PACTS")) {
            self.effects["pactsAvailable"] = 0;
            self.unlocked = false;
            game.updateCaches();
            return;
          }
          self.effects = {
            pactsAvailable: 1 + game.getEffect("mausoleumBonus"),
          };
          if (game.religion.getPact("fractured").on >= 1) {
            self.effects["pactsAvailable"] = 0;
          }
          game.updateCaches();
        },
        evaluateLocks: function (game) {
          return game.getFeatureFlag("MAUSOLEUM_PACTS");
        },
        //flavor: $I("religion.tu.mausoleum.flavor")
      },
      {
        name: "holyGenocide",
        label: $I("religion.tu.holyGenocide.label"),
        description: $I("religion.tu.holyGenocide.desc"),
        prices: [
          { name: "relic", val: 100000 },
          { name: "void", val: 25000 },
        ],
        tier: 25,
        priceRatio: 1.15,
        effects: {
          maxKittensRatio: -0.01,
          simScalingRatio: 0.02,
          activeHG: 0,
        },
        unlocked: false,
        unlocks: {
          challenges: ["postApocalypse"],
        },
        calculateEffects: function (self, game) {
          self.effects["activeHG"] = game.religion.activeHolyGenocide;
        },
        togglable: true,
        flavor: $I("religion.tu.holyGenocide.flavor"),
      },
      //Holy Memecide
      //I'm not sure if TT27 is good place yet
      {
        name: "darkParacosm",
        label: $I("religion.tu.darkParacosm.label"),
        description: $I("religion.tu.darkParacosm.desc"),
        prices: [
          { name: "relic", val: 230000 },
          { name: "void", val: 29000 },
          { name: "paragon", val: 8, priceRatio: 2 },
        ],
        priceRules: true,
        tier: 27,
        priceRatio: 1.75,
        effects: {
          milleninumParagon: 1,
        },
        calculateEffects: function (self, game) {
          if (!game.getFeatureFlag("DARK_PARACOSM")) {
            self.unlocked = false;
          }
        },
        evaluateLocks: function (game) {
          return game.getFeatureFlag("DARK_PARACOSM");
        },
        unlocked: false,
        flavor: $I("religion.tu.darkParacosm.flavor"),
      },
    ];
  }

  static createPacts(): Pact[] {
    return [
      {
        name: "pactOfCleansing",
        val: 0,
        on: 0,
        label: $I("religion.pact.pactOfCleansing.label"),
        description: $I("religion.pact.pactOfCleansing.desc"),
        prices: [{ name: "relic", val: 100 }],
        unlocks: {
          //"pacts": ["pactOfFanaticism"]
        },
        effects: {
          pactsAvailable: -1,
          necrocornPerDay: 0,
          pactDeficitRecoveryRatio: 0.003,
          pactGlobalResourceRatio: 0.0005,
          //"cathPollutionPerTickCon" : -5
        },
        unlocked: false,
        calculateEffects: function (self, game) {
          if (!game.getFeatureFlag("MAUSOLEUM_PACTS")) {
            return;
          }
          self.effects["necrocornPerDay"] = game.getEffect(
            "pactNecrocornConsumption",
          );
        },
      },
      {
        name: "pactOfDestruction",
        val: 0,
        on: 0,
        label: $I("religion.pact.pactOfDestruction.label"),
        description: $I("religion.pact.pactOfDestruction.desc"),
        prices: [{ name: "relic", val: 100 }],
        unlocks: {
          //"pacts": ["pactOfGlowing"] will deal with this later
        },
        effects: {
          pactsAvailable: -1,
          necrocornPerDay: 0,
          pactDeficitRecoveryRatio: -0.0001,
          pactGlobalProductionRatio: 0.0005,
          //"cathPollutionPerTickProd" : 10
        },
        unlocked: false,
        calculateEffects: function (self, game) {
          if (!game.getFeatureFlag("MAUSOLEUM_PACTS")) {
            return;
          }
          self.effects["necrocornPerDay"] = game.getEffect(
            "pactNecrocornConsumption",
          );
        },
      },
      {
        name: "pactOfExtermination",
        val: 0,
        on: 0,
        label: $I("religion.pact.pactOfExtermination.label"),
        description: $I("religion.pact.pactOfExtermination.desc"),
        prices: [{ name: "relic", val: 100 }],
        effects: {
          pactsAvailable: -1,
          necrocornPerDay: 0,
          pactFaithRatio: 0.001,
        },
        unlocked: false,
        calculateEffects: function (self, game) {
          if (!game.getFeatureFlag("MAUSOLEUM_PACTS")) {
            return;
          }
          self.effects["necrocornPerDay"] = game.getEffect(
            "pactNecrocornConsumption",
          );
        },
      },
      {
        name: "pactOfPurity",
        val: 0,
        on: 0,
        label: $I("religion.pact.pactOfPurity.label"),
        description: $I("religion.pact.pactOfPurity.desc"),
        prices: [{ name: "relic", val: 100 }],
        //unlocks: {
        //"pacts": ["pactOfFlame", "pactOfFanaticism"]
        //},
        effects: {
          pactsAvailable: -1,
          necrocornPerDay: 0,
          pactDeficitRecoveryRatio: 0.005,
          pactBlackLibraryBoost: 0.0005,
          pactSpaceCompendiumRatio: 0.001,
          //"cathPollutionPerTickCon" : -7
        },
        unlocked: false,
        calculateEffects: function (self, game) {
          if (!game.getFeatureFlag("MAUSOLEUM_PACTS")) {
            return;
          }
          self.effects["necrocornPerDay"] = game.getEffect(
            "pactNecrocornConsumption",
          );
          game.religion.getZU("blackPyramid").jammed = false;
        },
      },
      {
        name: "pactOfArcane",
        val: 0,
        on: 0,
        label: $I("religion.pact.pactOfArcane.label"),
        description: $I("religion.pact.pactOfArcane.desc"),

        prices: [{ name: "relic", val: 100 }],
        effects: {
          pactsAvailable: -1,
          necrocornPerDay: 0,
          pactcraftRatio: 0.001,
          pactUniversalKnowHow: 0.1,
        },
        unlocked: false,
        calculateEffects: function (self, game) {
          if (!game.getFeatureFlag("MAUSOLEUM_PACTS")) {
            return;
          }
          self.effects["necrocornPerDay"] = game.getEffect(
            "pactNecrocornConsumption",
          );
          game.religion.getZU("blackPyramid").jammed = false;
        },
      },
      {
        name: "pactOfChronicler",
        val: 0,
        on: 0,
        label: $I("religion.pact.pactOfChronicler.label"),
        description: $I("religion.pact.pactOfChronicler.desc"),

        prices: [{ name: "relic", val: 100 }],
        effects: {
          pactsAvailable: -1,
          necrocornPerDay: 0,
          pactPerYearRatio: 0.003,
          umbraBoostRatio: 0.1,
          pacttimeRatio: 0.1,
        },
        unlocked: false,
        calculateEffects: function (self, game) {
          if (!game.getFeatureFlag("MAUSOLEUM_PACTS")) {
            return;
          }
          self.effects["necrocornPerDay"] = game.getEffect(
            "pactNecrocornConsumption",
          );
          game.religion.getZU("blackPyramid").jammed = false;
        },
      },
      {
        name: "fractured",
        val: 0,
        on: 0,
        label: $I("religion.pact.fractured.label"),
        description: $I("religion.pact.fractured.desc"),
        prices: [{ name: "catnip", val: 1 }],
        effects: {
          pyramidGlobalResourceRatio: -0.5,
          pyramidGlobalProductionRatio: -0.5,
          pyramidFaithRatio: -0.5,
          pactsAvailable: 0,
        },
        limitBuild: 1,
        special: true,
        unlocked: false,
        calculateEffects: function (self, game) {
          if (!game.getFeatureFlag("MAUSOLEUM_PACTS")) {
            self.effects = {
              pyramidGlobalResourceRatio: 0,
              pyramidGlobalProductionRatio: 0,
              pyramidFaithRatio: 0,
              pactsAvailable: 0,
            };
            return;
          }
          if (self.on >= 1) {
            for (let i = 0; i < game.religion.pactsManager.pacts.length; i++) {
              game.religion.pactsManager.pacts[i].on = 0;
              game.religion.pactsManager.pacts[i].val = 0;
              game.religion.pactsManager.pacts[i].unlocked =
                game.religion.pactsManager.pacts[i].name == "fractured";
            }
            self.val = 1;
            self.on = 1;
          }
        },
      },
    ];
  }
}

window.ReligionData = ReligionData;

export default ReligionData;
