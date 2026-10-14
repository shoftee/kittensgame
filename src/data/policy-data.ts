import { resolveText, type TextEntry, type TextResolver } from "./text";

interface PolicyEntry extends TextEntry {
  label: string;
  description: string | TextResolver;
  prices: ResourcePrice[];
}

const policyEntries: Record<PolicyId, PolicyEntry> = {
  liberty: {
    label: $I("policy.liberty.label"),
    description: $I("policy.liberty.desc"),
    prices: [{ name: "culture", val: 150 }],
  },
  tradition: {
    label: $I("policy.tradition.label"),
    description: $I("policy.tradition.desc"),
    prices: [{ name: "culture", val: 150 }],
  },
  monarchy: {
    label: $I("policy.monarchy.label"),
    description: $I("policy.monarchy.desc"),
    prices: [{ name: "culture", val: 1500 }],
  },
  authocracy: {
    label: $I("policy.autocracy.label"),
    description: $I("policy.autocracy.desc"),
    prices: [{ name: "culture", val: 1500 }],
  },
  republic: {
    label: $I("policy.republic.label"),
    description: $I("policy.republic.desc"),
    prices: [{ name: "culture", val: 1500 }],
  },
  socialism: {
    label: $I("policy.socialism.label"),
    description: $I("policy.socialism.desc"),
    prices: [{ name: "culture", val: 7500 }],
  },
  scientificCommunism: {
    label: $I("policy.scientificCommunism.label"),
    description: $I("policy.scientificCommunism.desc"),
    prices: [{ name: "culture", val: 8500 }],
  },
  liberalism: {
    label: $I("policy.liberalism.label"),
    description: $I("policy.liberalism.desc"),
    prices: [{ name: "culture", val: 15000 }],
  },
  communism: {
    label: $I("policy.communism.label"),
    description: $I("policy.communism.desc"),
    prices: [{ name: "culture", val: 15000 }],
  },
  fascism: {
    label: $I("policy.fascism.label"),
    description: $I("policy.fascism.desc"),
    prices: [{ name: "culture", val: 15000 }],
  },
  technocracy: {
    label: $I("policy.technocracy.label"),
    description: $I("policy.technocracy.desc"),
    prices: [{ name: "culture", val: 150000 }],
  },
  theocracy: {
    label: $I("policy.theocracy.label"),
    description: $I("policy.theocracy.desc"),
    prices: [{ name: "culture", val: 150000 }],
  },
  expansionism: {
    label: $I("policy.expansionism.label"),
    description: $I("policy.expansionism.desc"),
    prices: [{ name: "culture", val: 150000 }],
  },
  transkittenism: {
    label: $I("policy.transkittenism.label"),
    description: $I("policy.transkittenism.desc"),
    prices: [{ name: "culture", val: 1500000 }],
  },
  necrocracy: {
    label: $I("policy.necrocracy.label"),
    description: $I("policy.necrocracy.desc"),
    prices: [{ name: "culture", val: 1500000 }],
  },
  radicalXenophobia: {
    label: $I("policy.radicalXenophobia.label"),
    description: $I("policy.radicalXenophobia.desc"),
    prices: [{ name: "culture", val: 1500000 }],
  },
  diplomacy: {
    label: $I("policy.diplomacy.label"),
    description: $I("policy.diplomacy.desc"),
    prices: [{ name: "culture", val: 1600 }],
  },
  isolationism: {
    label: $I("policy.isolationism.label"),
    description: $I("policy.isolationism.desc"),
    prices: [{ name: "culture", val: 1600 }],
  },
  zebraRelationsAppeasement: {
    label: $I("policy.zebraRelationsAppeasement.label"),
    description: $I("policy.zebraRelationsAppeasement.desc"),
    prices: [{ name: "culture", val: 5000 }],
  },
  zebraRelationsBellicosity: {
    label: $I("policy.zebraRelationsBellicosity.label"),
    description: $I("policy.zebraRelationsBellicosity.desc"),
    prices: [{ name: "culture", val: 5000 }],
  },
  knowledgeSharing: {
    label: $I("policy.knowledgeSharing.label"),
    description: $I("policy.knowledgeSharing.desc"),
    prices: [{ name: "culture", val: 4000 }],
  },
  culturalExchange: {
    label: $I("policy.culturalExchange.label"),
    description: $I("policy.culturalExchange.desc"),
    prices: [{ name: "culture", val: 4000 }],
  },
  bigStickPolicy: {
    label: $I("policy.bigStickPolicy.label"),
    description: $I("policy.bigStickPolicy.desc"),
    prices: [{ name: "culture", val: 4000 }],
  },
  cityOnAHill: {
    label: $I("policy.cityOnAHill.label"),
    description: $I("policy.cityOnAHill.desc"),
    prices: [{ name: "culture", val: 4000 }],
  },
  outerSpaceTreaty: {
    label: $I("policy.outerSpaceTreaty.label"),
    description: $I("policy.outerSpaceTreaty.desc"),
    prices: [{ name: "culture", val: 10000 }],
  },
  militarizeSpace: {
    label: $I("policy.militarizeSpace.label"),
    description: $I("policy.militarizeSpace.desc"),
    prices: [{ name: "culture", val: 10000 }],
  },
  lizardRelationsEcologists: {
    label: $I("policy.lizardRelationsEcologists.label"),
    description: $I("policy.lizardRelationsEcologists.desc"),
    prices: [{ name: "culture", val: 2100 }],
  },
  lizardRelationsPriests: {
    label: $I("policy.lizardRelationsPriests.label"),
    description: $I("policy.lizardRelationsPriests.desc"),
    prices: [{ name: "culture", val: 2100 }],
  },
  lizardRelationsDiplomats: {
    label: $I("policy.lizardRelationsDiplomats.label"),
    description: $I("policy.lizardRelationsDiplomats.desc"),
    prices: [{ name: "culture", val: 2100 }],
  },
  sharkRelationsScribes: {
    label: $I("policy.sharkRelationsScribes.label"),
    description: $I("policy.sharkRelationsScribes.desc"),
    prices: [{ name: "culture", val: 2200 }],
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
  },
  sharkRelationsBotanists: {
    label: $I("policy.sharkRelationsBotanists.label"),
    description: $I("policy.sharkRelationsBotanists.desc"),
    prices: [{ name: "culture", val: 2200 }],
  },
  griffinRelationsMetallurgists: {
    label: $I("policy.griffinRelationsMetallurgists.label"),
    description: $I("policy.griffinRelationsMetallurgists.desc"),
    prices: [{ name: "culture", val: 16000 }],
  },
  griffinRelationsScouts: {
    label: $I("policy.griffinRelationsScouts.label"),
    description: $I("policy.griffinRelationsScouts.desc"),
    prices: [{ name: "culture", val: 16000 }],
  },
  griffinRelationsMachinists: {
    label: $I("policy.griffinRelationsMachinists.label"),
    description: $I("policy.griffinRelationsMachinists.desc"),
    prices: [{ name: "culture", val: 16000 }],
  },
  nagaRelationsMasons: {
    label: $I("policy.nagaRelationsMasons.label"),
    description: $I("policy.nagaRelationsMasons.desc"),
    prices: [{ name: "culture", val: 8000 }],
  },
  nagaRelationsCultists: {
    label: $I("policy.nagaRelationsCultists.label"),
    description: $I("policy.nagaRelationsCultists.desc"),
    prices: [{ name: "culture", val: 8000 }],
  },
  nagaRelationsArchitects: {
    label: $I("policy.nagaRelationsArchitects.label"),
    description: $I("policy.nagaRelationsArchitects.desc"),
    prices: [{ name: "culture", val: 8000 }],
  },
  spiderRelationsGeologists: {
    label: $I("policy.spiderRelationsGeologists.label"),
    description: $I("policy.spiderRelationsGeologists.desc"),
    prices: [{ name: "culture", val: 20000 }],
  },
  spiderRelationsChemists: {
    label: $I("policy.spiderRelationsChemists.label"),
    description: $I("policy.spiderRelationsChemists.desc"),
    prices: [{ name: "culture", val: 20000 }],
  },
  spiderRelationsPaleontologists: {
    label: $I("policy.spiderRelationsPaleontologists.label"),
    description: $I("policy.spiderRelationsPaleontologists.desc"),
    prices: [{ name: "culture", val: 20000 }],
  },
  dragonRelationsPhysicists: {
    label: $I("policy.dragonRelationsPhysicists.label"),
    description: $I("policy.dragonRelationsPhysicists.desc"),
    prices: [{ name: "culture", val: 30000 }],
  },
  dragonRelationsAstrologers: {
    label: $I("policy.dragonRelationsAstrologers.label"),
    description: $I("policy.dragonRelationsAstrologers.desc"),
    prices: [{ name: "culture", val: 30000 }],
  },
  dragonRelationsDynamicists: {
    label: $I("policy.dragonRelationsDynamicists.label"),
    description: $I("policy.dragonRelationsDynamicists.desc"),
    prices: [{ name: "culture", val: 30000 }],
  },
  stoicism: {
    label: $I("policy.stoicism.label"),
    description: $I("policy.stoicism.desc"),
    prices: [{ name: "culture", val: 2500 }],
  },
  epicurianism: {
    label: $I("policy.epicurianism.label"),
    description: $I("policy.epicurianism.desc"),
    prices: [{ name: "culture", val: 2500 }],
  },
  carnivale: {
    label: $I("policy.carnivale.label"),
    description: $I("policy.carnivale.desc"),
    prices: [{ name: "culture", val: 3500 }],
  },
  extravagance: {
    label: $I("policy.extravagance.label"),
    description: $I("policy.extravagance.desc"),
    prices: [{ name: "culture", val: 3500 }],
  },
  rationing: {
    label: $I("policy.rationing.label"),
    description: $I("policy.rationing.desc"),
    prices: [{ name: "culture", val: 3500 }],
  },
  frugality: {
    label: $I("policy.frugality.label"),
    description: $I("policy.frugality.desc"),
    prices: [{ name: "culture", val: 3500 }],
  },
  rationality: {
    label: $I("policy.rationality.label"),
    description: $I("policy.rationality.desc"),
    prices: [{ name: "culture", val: 3000 }],
  },
  mysticism: {
    label: $I("policy.mysticism.label"),
    description: $I("policy.mysticism.desc"),
    prices: [{ name: "culture", val: 3000 }],
  },
  stripMining: {
    label: $I("policy.stripMining.label"),
    description: $I("policy.stripMining.desc"),
    prices: [{ name: "science", val: 2000 }],
  },
  clearCutting: {
    label: $I("policy.clearCutting.label"),
    description: $I("policy.clearCutting.desc"),
    prices: [{ name: "science", val: 2000 }],
  },
  environmentalism: {
    label: $I("policy.environmentalism.label"),
    description: $I("policy.environmentalism.desc"),
    prices: [{ name: "culture", val: 2000 }],
  },
  sustainability: {
    label: $I("policy.sustainability.label"),
    description: $I("policy.sustainability.desc"),
    prices: [{ name: "culture", val: 10000 }],
  },
  fullIndustrialization: {
    label: $I("policy.fullIndustrialization.label"),
    description: $I("policy.fullIndustrialization.desc"),
    prices: [{ name: "culture", val: 10000 }],
  },
  conservation: {
    label: $I("policy.conservation.label"),
    description: $I("policy.conservation.desc"),
    prices: [{ name: "culture", val: 10000 }],
  },
  openWoodlands: {
    label: $I("policy.openWoodlands.label"),
    description: $I("policy.openWoodlands.desc"),
    prices: [{ name: "culture", val: 10000 }],
  },
  cryochamberExtraction: {
    label: $I("policy.cryochamberExtraction.label"),
    description: $I("policy.cryochamberExtraction.desc"),
    prices: [{ name: "manpower", val: 10000 }],
  },
  terraformingInsight: {
    label: $I("policy.terraformingInsight.label"),
    description: $I("policy.terraformingInsight.desc"),
    prices: [{ name: "manpower", val: 10000 }],
  },
  siphoning: {
    label: $I("policy.siphoning.label"),
    description: $I("policy.siphoning.desc"),
    prices: [{ name: "necrocorn", val: 1 }],
  },
  feedingFrenzy: {
    label: $I("policy.feedingFrenzy.label"),
    description: $I("policy.feedingFrenzy.desc"),
    prices: [{ name: "necrocorn", val: 1 }],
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
}

window.PolicyData = PolicyData;

export default PolicyData;
