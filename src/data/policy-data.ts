import { resolveText, type TextEntry, type TextResolver } from "./text";

type PolicyUpgrades = Record<string, string[]>;
type PolicyUpgradesResolver = (game: GamePage) => PolicyUpgrades;

interface PolicyEntry extends TextEntry {
  label: string;
  description: string | TextResolver;
  prices: ResourcePrice[];
  blocks: PolicyId[];
  unlocks?: Record<string, MetaSignal[]>;
  upgrades?: PolicyUpgrades | PolicyUpgradesResolver;
}

const policyEntries: Record<PolicyId, PolicyEntry> = {
  liberty: {
    label: $I("policy.liberty.label"),
    description: $I("policy.liberty.desc"),
    prices: [{ name: "culture", val: 150 }],
    blocks: ["tradition"],
    unlocks: {
      policies: ["authocracy", "republic"],
    },
  },
  tradition: {
    label: $I("policy.tradition.label"),
    description: $I("policy.tradition.desc"),
    prices: [{ name: "culture", val: 150 }],
    blocks: ["liberty"],
    unlocks: {
      policies: ["authocracy", "monarchy"],
    },
  },
  monarchy: {
    label: $I("policy.monarchy.label"),
    description: $I("policy.monarchy.desc"),
    prices: [{ name: "culture", val: 1500 }],
    blocks: ["authocracy", "republic", "communism"],
    unlocks: {
      policies: ["liberalism", "fascism"],
    },
    upgrades: {
      buildings: ["factory"],
    },
  },
  authocracy: {
    label: $I("policy.autocracy.label"),
    description: $I("policy.autocracy.desc"),
    prices: [{ name: "culture", val: 1500 }],
    blocks: ["monarchy", "republic", "liberalism"],
    unlocks: {
      policies: ["communism", "fascism", "socialism"],
    },
  },
  republic: {
    label: $I("policy.republic.label"),
    description: $I("policy.republic.desc"),
    prices: [{ name: "culture", val: 1500 }],
    blocks: ["monarchy", "authocracy", "fascism"],
    unlocks: {
      policies: ["liberalism", "communism", "socialism"],
    },
  },
  socialism: {
    label: $I("policy.socialism.label"),
    description: $I("policy.socialism.desc"),
    prices: [{ name: "culture", val: 7500 }],
    blocks: [],
    unlocks: {
      policies: ["scientificCommunism"],
    },
  },
  scientificCommunism: {
    label: $I("policy.scientificCommunism.label"),
    description: $I("policy.scientificCommunism.desc"),
    prices: [{ name: "culture", val: 8500 }],
    blocks: [],
    upgrades: {
      policies: ["socialism"],
    },
  },
  liberalism: {
    label: $I("policy.liberalism.label"),
    description: $I("policy.liberalism.desc"),
    prices: [{ name: "culture", val: 15000 }],
    blocks: ["communism", "fascism"],
  },
  communism: {
    label: $I("policy.communism.label"),
    description: $I("policy.communism.desc"),
    prices: [{ name: "culture", val: 15000 }],
    blocks: ["liberalism", "fascism"],
  },
  fascism: {
    label: $I("policy.fascism.label"),
    description: $I("policy.fascism.desc"),
    prices: [{ name: "culture", val: 15000 }],
    blocks: ["liberalism", "communism"],
  },
  technocracy: {
    label: $I("policy.technocracy.label"),
    description: $I("policy.technocracy.desc"),
    prices: [{ name: "culture", val: 150000 }],
    blocks: ["theocracy", "expansionism"],
  },
  theocracy: {
    label: $I("policy.theocracy.label"),
    description: $I("policy.theocracy.desc"),
    prices: [{ name: "culture", val: 150000 }],
    blocks: ["technocracy", "expansionism"],
  },
  expansionism: {
    label: $I("policy.expansionism.label"),
    description: $I("policy.expansionism.desc"),
    prices: [{ name: "culture", val: 150000 }],
    blocks: ["technocracy", "theocracy"],
  },
  transkittenism: {
    label: $I("policy.transkittenism.label"),
    description: $I("policy.transkittenism.desc"),
    prices: [{ name: "culture", val: 1500000 }],
    blocks: ["necrocracy", "radicalXenophobia"],
    upgrades: {
      buildings: ["library"],
      spaceBuilding: ["moonBase"],
    },
  },
  necrocracy: {
    label: $I("policy.necrocracy.label"),
    description: $I("policy.necrocracy.desc"),
    prices: [{ name: "culture", val: 1500000 }],
    blocks: ["transkittenism", "radicalXenophobia"],
  },
  radicalXenophobia: {
    label: $I("policy.radicalXenophobia.label"),
    description: $I("policy.radicalXenophobia.desc"),
    prices: [{ name: "culture", val: 1500000 }],
    blocks: ["transkittenism", "necrocracy"],
    unlocks: {
      pacts: [
        "pactOfCleansing",
        "pactOfDestruction",
        "pactOfExtermination",
        "pactOfPurity",
        "pactOfChronicler",
        "pactOfArcane",
      ],
    },
    upgrades: {
      transcendenceUpgrades: ["mausoleum"],
      policies: ["feedingFrenzy"],
    },
  },
  diplomacy: {
    label: $I("policy.diplomacy.label"),
    description: $I("policy.diplomacy.desc"),
    prices: [{ name: "culture", val: 1600 }],
    blocks: ["isolationism"],
    unlocks: {
      policies: ["knowledgeSharing", "culturalExchange"],
    },
  },
  isolationism: {
    label: $I("policy.isolationism.label"),
    description: $I("policy.isolationism.desc"),
    prices: [{ name: "culture", val: 1600 }],
    blocks: ["diplomacy"],
    unlocks: {
      policies: ["bigStickPolicy", "cityOnAHill"],
    },
  },
  zebraRelationsAppeasement: {
    label: $I("policy.zebraRelationsAppeasement.label"),
    description: $I("policy.zebraRelationsAppeasement.desc"),
    prices: [{ name: "culture", val: 5000 }],
    blocks: ["zebraRelationsBellicosity"],
  },
  zebraRelationsBellicosity: {
    label: $I("policy.zebraRelationsBellicosity.label"),
    description: $I("policy.zebraRelationsBellicosity.desc"),
    prices: [{ name: "culture", val: 5000 }],
    blocks: ["zebraRelationsAppeasement"],
  },
  knowledgeSharing: {
    label: $I("policy.knowledgeSharing.label"),
    description: $I("policy.knowledgeSharing.desc"),
    prices: [{ name: "culture", val: 4000 }],
    blocks: ["culturalExchange"],
  },
  culturalExchange: {
    label: $I("policy.culturalExchange.label"),
    description: $I("policy.culturalExchange.desc"),
    prices: [{ name: "culture", val: 4000 }],
    blocks: ["knowledgeSharing"],
  },
  bigStickPolicy: {
    label: $I("policy.bigStickPolicy.label"),
    description: $I("policy.bigStickPolicy.desc"),
    prices: [{ name: "culture", val: 4000 }],
    blocks: ["cityOnAHill"],
  },
  cityOnAHill: {
    label: $I("policy.cityOnAHill.label"),
    description: $I("policy.cityOnAHill.desc"),
    prices: [{ name: "culture", val: 4000 }],
    blocks: ["bigStickPolicy"],
  },
  outerSpaceTreaty: {
    label: $I("policy.outerSpaceTreaty.label"),
    description: $I("policy.outerSpaceTreaty.desc"),
    prices: [{ name: "culture", val: 10000 }],
    blocks: ["militarizeSpace"],
  },
  militarizeSpace: {
    label: $I("policy.militarizeSpace.label"),
    description: $I("policy.militarizeSpace.desc"),
    prices: [{ name: "culture", val: 10000 }],
    blocks: ["outerSpaceTreaty"],
    upgrades: {
      spaceBuilding: ["sattelite"],
      buildings: ["observatory"],
    },
  },
  lizardRelationsEcologists: {
    label: $I("policy.lizardRelationsEcologists.label"),
    description: $I("policy.lizardRelationsEcologists.desc"),
    prices: [{ name: "culture", val: 2100 }],
    blocks: ["lizardRelationsPriests", "lizardRelationsDiplomats"],
    upgrades: {
      buildings: ["magneto"],
    },
  },
  lizardRelationsPriests: {
    label: $I("policy.lizardRelationsPriests.label"),
    description: $I("policy.lizardRelationsPriests.desc"),
    prices: [{ name: "culture", val: 2100 }],
    blocks: ["lizardRelationsEcologists", "lizardRelationsDiplomats"],
  },
  lizardRelationsDiplomats: {
    label: $I("policy.lizardRelationsDiplomats.label"),
    description: $I("policy.lizardRelationsDiplomats.desc"),
    prices: [{ name: "culture", val: 2100 }],
    blocks: ["lizardRelationsEcologists", "lizardRelationsPriests"],
  },
  sharkRelationsScribes: {
    label: $I("policy.sharkRelationsScribes.label"),
    description: $I("policy.sharkRelationsScribes.desc"),
    prices: [{ name: "culture", val: 2200 }],
    blocks: ["sharkRelationsMerchants", "sharkRelationsBotanists"],
  },
  sharkRelationsMerchants: {
    label: $I("policy.sharkRelationsMerchants.label"),
    description: (game) => {
      //The operation of recalculating the bonus isn't that heavy, so force-recalculate whenever we update the description.
      game.diplomacy.calculateTradeBonusFromPolicies(
        "sharks" /*this argument doesn't actually matter*/,
        game,
      );
      const policy = game.science.getPolicy("sharkRelationsMerchants");
      return (
        $I("policy.sharkRelationsMerchants.desc") +
        "<br>" +
        $I("policy.sharkRelationsMerchants.currentBonus", [
          "+" +
            game.toDisplayPercentage(
              policy.lastCalculatedBonus ?? 0,
              0,
              false,
            ) +
            "%",
        ])
      );
    },
    prices: [{ name: "culture", val: 2200 }],
    blocks: ["sharkRelationsScribes", "sharkRelationsBotanists"],
  },
  sharkRelationsBotanists: {
    label: $I("policy.sharkRelationsBotanists.label"),
    description: $I("policy.sharkRelationsBotanists.desc"),
    prices: [{ name: "culture", val: 2200 }],
    blocks: ["sharkRelationsScribes", "sharkRelationsMerchants"],
    upgrades: {
      buildings: ["biolab", "brewery"],
    },
  },
  griffinRelationsMetallurgists: {
    label: $I("policy.griffinRelationsMetallurgists.label"),
    description: $I("policy.griffinRelationsMetallurgists.desc"),
    prices: [{ name: "culture", val: 16000 }],
    blocks: ["griffinRelationsMachinists", "griffinRelationsScouts"],
  },
  griffinRelationsScouts: {
    label: $I("policy.griffinRelationsScouts.label"),
    description: $I("policy.griffinRelationsScouts.desc"),
    prices: [{ name: "culture", val: 16000 }],
    blocks: ["griffinRelationsMachinists", "griffinRelationsMetallurgists"],
  },
  griffinRelationsMachinists: {
    label: $I("policy.griffinRelationsMachinists.label"),
    description: $I("policy.griffinRelationsMachinists.desc"),
    prices: [{ name: "culture", val: 16000 }],
    blocks: ["griffinRelationsMetallurgists", "griffinRelationsScouts"],
    upgrades: {
      buildings: ["steamworks"],
    },
  },
  nagaRelationsMasons: {
    label: $I("policy.nagaRelationsMasons.label"),
    description: $I("policy.nagaRelationsMasons.desc"),
    prices: [{ name: "culture", val: 8000 }],
    blocks: ["nagaRelationsCultists", "nagaRelationsArchitects"],
    upgrades: {
      buildings: ["quarry"],
    },
  },
  nagaRelationsCultists: {
    label: $I("policy.nagaRelationsCultists.label"),
    description: $I("policy.nagaRelationsCultists.desc"),
    prices: [{ name: "culture", val: 8000 }],
    blocks: ["nagaRelationsMasons", "nagaRelationsArchitects"],
    upgrades: {
      buildings: ["ziggurat"],
    },
  },
  nagaRelationsArchitects: {
    label: $I("policy.nagaRelationsArchitects.label"),
    description: $I("policy.nagaRelationsArchitects.desc"),
    prices: [{ name: "culture", val: 8000 }],
    blocks: ["nagaRelationsMasons", "nagaRelationsCultists"],
  },
  spiderRelationsGeologists: {
    label: $I("policy.spiderRelationsGeologists.label"),
    description: $I("policy.spiderRelationsGeologists.desc"),
    prices: [{ name: "culture", val: 20000 }],
    blocks: ["spiderRelationsChemists", "spiderRelationsPaleontologists"],
  },
  spiderRelationsChemists: {
    label: $I("policy.spiderRelationsChemists.label"),
    description: $I("policy.spiderRelationsChemists.desc"),
    prices: [{ name: "culture", val: 20000 }],
    blocks: ["spiderRelationsGeologists", "spiderRelationsPaleontologists"],
  },
  spiderRelationsPaleontologists: {
    label: $I("policy.spiderRelationsPaleontologists.label"),
    description: $I("policy.spiderRelationsPaleontologists.desc"),
    prices: [{ name: "culture", val: 20000 }],
    blocks: ["spiderRelationsChemists", "spiderRelationsGeologists"],
  },
  dragonRelationsPhysicists: {
    label: $I("policy.dragonRelationsPhysicists.label"),
    description: $I("policy.dragonRelationsPhysicists.desc"),
    prices: [{ name: "culture", val: 30000 }],
    blocks: ["dragonRelationsAstrologers", "dragonRelationsDynamicists"],
    upgrades: {
      buildings: ["harbor"],
    },
  },
  dragonRelationsAstrologers: {
    label: $I("policy.dragonRelationsAstrologers.label"),
    description: $I("policy.dragonRelationsAstrologers.desc"),
    prices: [{ name: "culture", val: 30000 }],
    blocks: ["dragonRelationsPhysicists", "dragonRelationsDynamicists"],
  },
  dragonRelationsDynamicists: {
    label: $I("policy.dragonRelationsDynamicists.label"),
    description: $I("policy.dragonRelationsDynamicists.desc"),
    prices: [{ name: "culture", val: 30000 }],
    blocks: ["dragonRelationsPhysicists", "dragonRelationsAstrologers"],
  },
  stoicism: {
    label: $I("policy.stoicism.label"),
    description: $I("policy.stoicism.desc"),
    prices: [{ name: "culture", val: 2500 }],
    blocks: ["epicurianism"],
    unlocks: {
      policies: ["rationality", "mysticism", "rationing", "frugality"],
    },
    upgrades: {
      buildings: ["brewery"],
    },
  },
  epicurianism: {
    label: $I("policy.epicurianism.label"),
    description: $I("policy.epicurianism.desc"),
    prices: [{ name: "culture", val: 2500 }],
    blocks: ["stoicism"],
    unlocks: {
      policies: ["rationality", "mysticism", "carnivale", "extravagance"],
    },
  },
  carnivale: {
    label: $I("policy.carnivale.label"),
    description: $I("policy.carnivale.desc"),
    prices: [{ name: "culture", val: 3500 }],
    blocks: ["extravagance"],
  },
  extravagance: {
    label: $I("policy.extravagance.label"),
    description: $I("policy.extravagance.desc"),
    prices: [{ name: "culture", val: 3500 }],
    blocks: ["carnivale"],
  },
  rationing: {
    label: $I("policy.rationing.label"),
    description: $I("policy.rationing.desc"),
    prices: [{ name: "culture", val: 3500 }],
    blocks: ["frugality"],
  },
  frugality: {
    label: $I("policy.frugality.label"),
    description: $I("policy.frugality.desc"),
    prices: [{ name: "culture", val: 3500 }],
    blocks: ["rationing"],
    upgrades: {
      buildings: ["mint"],
    },
  },
  rationality: {
    label: $I("policy.rationality.label"),
    description: $I("policy.rationality.desc"),
    prices: [{ name: "culture", val: 3000 }],
    blocks: ["mysticism"],
  },
  mysticism: {
    label: $I("policy.mysticism.label"),
    description: $I("policy.mysticism.desc"),
    prices: [{ name: "culture", val: 3000 }],
    blocks: ["rationality"],
  },
  stripMining: {
    label: $I("policy.stripMining.label"),
    description: $I("policy.stripMining.desc"),
    prices: [{ name: "science", val: 2000 }],
    blocks: ["clearCutting", "environmentalism"],
    unlocks: {
      policies: ["sustainability", "fullIndustrialization"],
    },
  },
  clearCutting: {
    label: $I("policy.clearCutting.label"),
    description: $I("policy.clearCutting.desc"),
    prices: [{ name: "science", val: 2000 }],
    blocks: ["stripMining", "environmentalism"],
    unlocks: {
      policies: ["sustainability", "fullIndustrialization"],
    },
  },
  environmentalism: {
    label: $I("policy.environmentalism.label"),
    description: $I("policy.environmentalism.desc"),
    prices: [{ name: "culture", val: 2000 }],
    blocks: ["stripMining", "clearCutting"],
    unlocks: {
      policies: ["conservation", "openWoodlands"],
    },
  },
  sustainability: {
    label: $I("policy.sustainability.label"),
    description: $I("policy.sustainability.desc"),
    prices: [{ name: "culture", val: 10000 }],
    blocks: ["fullIndustrialization"],
  },
  fullIndustrialization: {
    label: $I("policy.fullIndustrialization.label"),
    description: $I("policy.fullIndustrialization.desc"),
    prices: [{ name: "culture", val: 10000 }],
    blocks: ["sustainability"],
    upgrades: {
      buildings: ["factory"],
    },
  },
  conservation: {
    label: $I("policy.conservation.label"),
    description: $I("policy.conservation.desc"),
    prices: [{ name: "culture", val: 10000 }],
    blocks: ["openWoodlands"],
  },
  openWoodlands: {
    label: $I("policy.openWoodlands.label"),
    description: $I("policy.openWoodlands.desc"),
    prices: [{ name: "culture", val: 10000 }],
    blocks: ["conservation"],
  },
  cryochamberExtraction: {
    label: $I("policy.cryochamberExtraction.label"),
    description: $I("policy.cryochamberExtraction.desc"),
    prices: [{ name: "manpower", val: 10000 }],
    blocks: ["terraformingInsight"],
  },
  terraformingInsight: {
    label: $I("policy.terraformingInsight.label"),
    description: $I("policy.terraformingInsight.desc"),
    prices: [{ name: "manpower", val: 10000 }],
    blocks: ["cryochamberExtraction"],
  },
  siphoning: {
    label: $I("policy.siphoning.label"),
    description: $I("policy.siphoning.desc"),
    prices: [{ name: "necrocorn", val: 1 }],
    blocks: ["feedingFrenzy", "upfrontPayment"],
  },
  feedingFrenzy: {
    label: $I("policy.feedingFrenzy.label"),
    description: $I("policy.feedingFrenzy.desc"),
    prices: [{ name: "necrocorn", val: 1 }],
    blocks: ["siphoning", "upfrontPayment"],
  },
  upfrontPayment: {
    label: $I("policy.upfrontPayment.label"),
    description: (game) => {
      const policy = game.science.getPolicy("upfrontPayment");
      let description = $I("policy.upfrontPayment.desc");
      //Add a warning to the description
      if (!policy.researched) {
        if (game.religion.getPact("fractured").on) {
          description +=
            '<br><span class="genericWarning">' +
            $I("policy.upfrontPayment.fractured") +
            "</span>";
        } else if (game.religion.pactsManager.necrocornDeficit) {
          description +=
            '<br><span class="genericWarning">' +
            $I("policy.upfrontPayment.warning") +
            "</span>";
        }
      }
      return description;
    },
    prices: [{ name: "necrocorn", val: 1 }],
    blocks: ["siphoning", "feedingFrenzy"],
    upgrades: (game) => ({
      pacts: game.religion.pactsManager.pacts.map((pact) => pact.name),
    }),
  },
};

class PolicyData {
  static getLabel(name: PolicyId): string {
    return policyEntries[name].label;
  }

  static getDescription(name: PolicyId, game: GamePage): string {
    return resolveText(policyEntries[name].description, game);
  }

  static getPrices(name: PolicyId): ResourcePrice[] {
    return policyEntries[name].prices;
  }

  static getBlocks(name: PolicyId): PolicyId[] {
    return policyEntries[name].blocks;
  }

  static getUnlocks(name: PolicyId): Record<string, MetaSignal[]> | undefined {
    return policyEntries[name].unlocks;
  }

  static getUpgrades(
    name: PolicyId,
    game: GamePage,
  ): PolicyUpgrades | undefined {
    const upgrades = policyEntries[name].upgrades;
    return typeof upgrades === "function" ? upgrades(game) : upgrades;
  }
}

window.PolicyData = PolicyData;

export default PolicyData;
