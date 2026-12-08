class VillageData {
  static createJobs(): Job[] {
    return [
      {
        name: "woodcutter",
        title: $I("village.job.woodcutter"),
        description: $I("village.job.woodcutter.desc"),

        modifiers: {
          wood: 0.018,
        },
        value: 0,
        unlocked: true,
        defaultUnlocked: true,
        flavor: $I("village.woodcutter.flavor"),
      },
      {
        name: "farmer",
        title: $I("village.job.farmer"),
        description: $I("village.job.farmer.desc"),

        modifiers: {
          catnip: 1,
        },
        value: 0,
        unlocked: false,
      },
      {
        name: "scholar",
        title: $I("village.job.scholar"),
        description: $I("village.job.scholar.desc"),

        modifiers: {},
        calculateEffects: function (self, game) {
          const modifiers: Record<string, number> = {
            science: 0.035,
          };

          if (game.workshop.get("astrophysicists").researched) {
            modifiers["starchart"] = 0.0001; //i'm not entirely sure if it is too little or too much
          }

          self.modifiers = modifiers;
        },
        value: 0,
        unlocked: false,
      },
      {
        name: "hunter",
        title: $I("village.job.hunter"),
        description: $I("village.job.hunter.desc"),

        modifiers: {
          manpower: 0.06,
        },
        value: 0,
        unlocked: false,
        flavor: $I("village.job.hunter.flavor"),
      },
      {
        name: "miner",
        title: $I("village.job.miner"),
        description: $I("village.job.miner.desc"),

        modifiers: {
          minerals: 0.05,
        },
        value: 0,
        unlocked: false,
        flavor: $I("village.job.miner.flavor"),
      },
      {
        name: "priest",
        title: $I("village.job.priest"),
        description: $I("village.job.priest.desc"),

        modifiers: {
          faith: 0.0015,
        },
        value: 0,
        unlocked: false,
        calculateEffects: function (self, game) {
          if (game.challenges.isActive("atheism")) {
            self.unlocked = false;
            for (const i in game.village.sim.kittens) {
              const kitten = game.village.sim.kittens[i];
              if (kitten.job == "priest") {
                game.village.unassignJob(kitten);
                console.warn(
                  "Kitten was unasigned from being a priest in atheism! " +
                    kitten.name +
                    " " +
                    kitten.surname,
                );
              }
            }
          }
        },
        evaluateLocks: function (game) {
          return !game.challenges.isActive("atheism");
        },
      },
      {
        name: "geologist",
        title: $I("village.job.geologist"),
        description: $I("village.job.geologist.desc"),

        modifiers: {},
        calculateEffects: function (self, game) {
          let coal = 0.015;
          let gold = 0;

          if (game.workshop.get("miningDrill").researched) {
            coal += 0.01;
            gold += 0.0005;
          }
          if (game.workshop.get("unobtainiumDrill").researched) {
            coal += 0.015;
            gold += 0.0005;
          }
          if (game.workshop.get("geodesy").researched) {
            coal += 0.0075;
            gold += 0.0008;
          } else {
            // Drills don't add gold before geodesy.
            gold = 0;
          }

          const modifiers: Record<string, number> = {
            coal: coal,
          };
          if (gold > 0) {
            modifiers["gold"] = gold;
          }

          self.modifiers = modifiers;

          const perSecond = function (perTick: number) {
            return game.getDisplayValueExt(
              perTick * game.ticksPerSecond,
              false,
              false,
              3,
            );
          };

          const fullyUpgraded =
            game.workshop.get("miningDrill").researched &&
            game.workshop.get("unobtainiumDrill").researched &&
            game.workshop.get("geodesy").researched;

          self.description = $I(
            fullyUpgraded
              ? "village.job.geologist.desc.upgraded"
              : "village.job.geologist.desc",
            [perSecond(coal)],
          );
          if (gold > 0) {
            self.description +=
              "<br>" + $I("village.job.geologist.desc.gold", [perSecond(gold)]);
          }
        },
        value: 0,
        unlocked: false,
      },
      {
        name: "engineer",
        title: $I("village.job.engineer"),
        description: $I("village.job.engineer.desc"),
        modifiers: {},
        value: 0,
        unlocked: false,
      },
      {
        name: "ambassador",
        title: $I("village.job.ambassador"),
        description: $I("village.job.ambassador.desc"),
        modifiers: {
          //July 2026: I've purposely made these effects a little weaker than is necessary.
          //We'll buff them later once we get a better feel for how strong they *ought* to be.
          tradeVolume: 0.0007,
          embassyEffectCap: 0.00133,
          tradeBlueprintChance: 0.00008,
          tradeSpiceChance: 0.00009,
          tradeNormalResChance: 0.00003,
          cultureConsumptionAmbassadors: 20,
          spiceConsumptionAmbassadors: 0.8,
        },
        lackResConvert: false,
        calculateEffects: function (self, game) {
          //--- UPDATE DESCRIPTION
          const scalesBasedOnEmbassies =
            game.getEffect("embassiesPerAmbassadorSlot") > 0; //Boolean variable
          const baseDescription = $I("village.job.ambassador.desc");
          let limitDescription = $I("village.job.ambassador.limit.per.race");

          if (scalesBasedOnEmbassies) {
            const computedLimit = game.village.getJobLimit(self.name);
            limitDescription = $I("village.job.ambassador.limit.calculated", [
              computedLimit,
            ]);
          }
          self.description = baseDescription + "<br>" + limitDescription;
          if ((game.religion.getTU("holyGenocide").val as number) > 0) {
            self.description += "<br>" + $I("village.job.notAffectedHG");
          }

          //--- UPDATE RESOURCE CONSUMPTION
          if (self.value > 5) {
            const scalingBase = self.value - 5;
            self.modifiers["cultureConsumptionAmbassadors"] =
              20 * (1 + 0.025 * scalingBase); //Quadratic scaling
            self.modifiers["spiceConsumptionAmbassadors"] =
              0.8 * (1 + 0.001 * scalingBase * scalingBase); //Cubic scaling
          } else {
            self.modifiers["cultureConsumptionAmbassadors"] = 20;
            self.modifiers["spiceConsumptionAmbassadors"] = 0.8;
          }
        },
        value: 0,
        unlocked: false,
      },
    ];
  }

  static createDefaultLoadouts(): Partial<Loadout>[] {
    return [
      {
        title: $I("village.loadout.default.balanced.title"),
        isDefault: true,
        pinned: false,
        leaderJob: "farmer",
        leaderTrait: {
          name: "engineer",
          title: $I("village.trait.engineer"),
        },
        jobs: [
          {
            name: "woodcutter",
            value: 1,
          },
          {
            name: "farmer",
            value: 1,
          },
          {
            name: "scholar",
            value: 1,
          },
          {
            name: "hunter",
            value: 1,
          },
          {
            name: "miner",
            value: 1,
          },
          {
            name: "priest",
            value: 1,
          },
          {
            name: "geologist",
            value: 1,
          },
          {
            name: "engineer",
            value: 0,
          },
        ],
      },
      {
        title: $I("village.loadout.default.farming.title"),
        isDefault: true,
        pinned: false,
        leaderJob: "farmer",
        leaderTrait: {
          name: "engineer",
          title: $I("village.trait.engineer"),
        },
        jobs: [
          {
            name: "woodcutter",
            value: 1,
          },
          {
            name: "farmer",
            value: 5,
          },
          {
            name: "scholar",
            value: 1,
          },
          {
            name: "hunter",
            value: 1,
          },
          {
            name: "miner",
            value: 1,
          },
          {
            name: "priest",
            value: 1,
          },
          {
            name: "geologist",
            value: 1,
          },
          {
            name: "engineer",
            value: 0,
          },
        ],
      },
      {
        title: $I("village.loadout.default.gathering.title"),
        isDefault: true,
        pinned: false,
        leaderJob: "woodcutter",
        leaderTrait: {
          name: "engineer",
          title: $I("village.trait.engineer"),
        },
        jobs: [
          {
            name: "woodcutter",
            value: 5,
          },
          {
            name: "farmer",
            value: 2,
          },
          {
            name: "scholar",
            value: 1,
          },
          {
            name: "hunter",
            value: 1,
          },
          {
            name: "miner",
            value: 5,
          },
          {
            name: "priest",
            value: 1,
          },
          {
            name: "geologist",
            value: 0,
          },
          {
            name: "engineer",
            value: 0,
          },
        ],
      },
      {
        title: $I("village.loadout.default.hunting.title"),
        isDefault: true,
        pinned: false,
        leaderJob: "hunter",
        leaderTrait: {
          name: "manager",
          title: $I("village.trait.manager"),
        },
        jobs: [
          {
            name: "woodcutter",
            value: 1,
          },
          {
            name: "farmer",
            value: 2,
          },
          {
            name: "scholar",
            value: 1,
          },
          {
            name: "hunter",
            value: 10,
          },
          {
            name: "miner",
            value: 1,
          },
          {
            name: "priest",
            value: 1,
          },
          {
            name: "geologist",
            value: 0,
          },
          {
            name: "engineer",
            value: 0,
          },
        ],
      },
      {
        title: $I("village.loadout.default.research.title"),
        isDefault: true,
        pinned: false,
        leaderJob: "scholar",
        leaderTrait: {
          name: "scientist",
          title: $I("village.trait.scientist"),
        },
        jobs: [
          {
            name: "woodcutter",
            value: 1,
          },
          {
            name: "farmer",
            value: 2,
          },
          {
            name: "scholar",
            value: 10,
          },
          {
            name: "hunter",
            value: 1,
          },
          {
            name: "miner",
            value: 1,
          },
          {
            name: "priest",
            value: 1,
          },
          {
            name: "geologist",
            value: 0,
          },
          {
            name: "engineer",
            value: 0,
          },
        ],
      },
      {
        title: $I("village.loadout.default.religion.title"),
        isDefault: true,
        pinned: false,
        leaderJob: "priest",
        leaderTrait: {
          name: "wise",
          title: $I("village.trait.wise"),
        },
        jobs: [
          {
            name: "woodcutter",
            value: 1,
          },
          {
            name: "farmer",
            value: 2,
          },
          {
            name: "scholar",
            value: 1,
          },
          {
            name: "hunter",
            value: 1,
          },
          {
            name: "miner",
            value: 1,
          },
          {
            name: "priest",
            value: 10,
          },
          {
            name: "geologist",
            value: 0,
          },
          {
            name: "engineer",
            value: 0,
          },
        ],
      },
      {
        title: $I("village.loadout.default.trade.title"),
        isDefault: true,
        pinned: false,
        leaderJob: "geologist",
        leaderTrait: {
          name: "merchant",
          title: $I("village.trait.merchant"),
        },
        jobs: [
          {
            name: "woodcutter",
            value: 1,
          },
          {
            name: "farmer",
            value: 2,
          },
          {
            name: "scholar",
            value: 1,
          },
          {
            name: "hunter",
            value: 5,
          },
          {
            name: "miner",
            value: 1,
          },
          {
            name: "priest",
            value: 1,
          },
          {
            name: "geologist",
            value: 5,
          },
          {
            name: "engineer",
            value: 0,
          },
        ],
      },
      {
        title: $I("village.loadout.default.metallurgy.title"),
        isDefault: true,
        pinned: false,
        leaderJob: "geologist",
        leaderTrait: {
          name: "metallurgist",
          title: $I("village.trait.metallurgist"),
        },
        jobs: [
          {
            name: "woodcutter",
            value: 1,
          },
          {
            name: "farmer",
            value: 2,
          },
          {
            name: "scholar",
            value: 1,
          },
          {
            name: "hunter",
            value: 1,
          },
          {
            name: "miner",
            value: 5,
          },
          {
            name: "priest",
            value: 1,
          },
          {
            name: "geologist",
            value: 5,
          },
          {
            name: "engineer",
            value: 0,
          },
        ],
      },
    ];
  }
}

window.VillageData = VillageData;

export default VillageData;
