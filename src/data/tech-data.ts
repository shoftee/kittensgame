import type { TextEntry } from "./text";

interface TechEntry extends TextEntry {
  label: string;
  description: string;
  effectDesc: string;
  flavor?: string;
  prices: ResourcePrice[];
}

const techEntries: Record<TechId, TechEntry> = {
  calendar: {
    label: $I("science.calendar.label"),
    description: $I("science.calendar.desc"),
    effectDesc: $I("science.calendar.effectDesc"),
    flavor: $I("science.calendar.flavor"),
    prices: [{ name: "science", val: 30 }],
  },
  agriculture: {
    label: $I("science.agriculture.label"),
    description: $I("science.agriculture.desc"),
    effectDesc: $I("science.agriculture.effectDesc"),
    flavor: $I("science.agriculture.flavor"),
    prices: [{ name: "science", val: 100 }],
  },
  archery: {
    label: $I("science.archery.label"),
    description: $I("science.archery.desc"),
    effectDesc: $I("science.archery.effectDesc"),
    flavor: $I("science.archery.flavor"),
    prices: [{ name: "science", val: 300 }],
  },
  mining: {
    label: $I("science.mining.label"),
    description: $I("science.mining.desc"),
    effectDesc: $I("science.mining.effectDesc"),
    flavor: $I("science.mining.flavor"),
    prices: [{ name: "science", val: 500 }],
  },
  metal: {
    label: $I("science.metal.label"),
    description: $I("science.metal.desc"),
    effectDesc: $I("science.metal.effectDesc"),
    prices: [{ name: "science", val: 900 }],
  },
  animal: {
    label: $I("science.animal.label"),
    description: $I("science.animal.desc"),
    effectDesc: $I("science.animal.effectDesc"),
    prices: [{ name: "science", val: 500 }], //mostly does nothing, so price is lower
  },
  brewery: {
    label: $I("science.brewery.label"),
    description: $I("science.brewery.desc"),
    effectDesc: $I("science.brewery.effectDesc"),
    prices: [{ name: "science", val: 1200 }],
  },
  civil: {
    label: $I("science.civil.label"),
    description: $I("science.civil.desc"),
    effectDesc: $I("science.civil.effectDesc"),
    flavor: $I("science.civil.flavor"),
    prices: [{ name: "science", val: 1500 }],
  },
  math: {
    label: $I("science.math.label"),
    description: $I("science.math.desc"),
    effectDesc: $I("science.math.effectDesc"),
    flavor: $I("science.math.flavor"),
    prices: [{ name: "science", val: 1000 }],
  },
  construction: {
    label: $I("science.construction.label"),
    description: $I("science.construction.desc"),
    effectDesc: $I("science.construction.effectDesc"),
    flavor: $I("science.construction.flavor"),
    prices: [{ name: "science", val: 1300 }],
  },
  engineering: {
    label: $I("science.engineering.label"),
    description: $I("science.engineering.desc"),
    effectDesc: $I("science.engineering.effectDesc"),
    prices: [{ name: "science", val: 1500 }],
  },
  currency: {
    label: $I("science.currency.label"),
    description: $I("science.currency.desc"),
    effectDesc: $I("science.currency.effectDesc"),
    prices: [{ name: "science", val: 2200 }],
  },
  writing: {
    label: $I("science.writing.label"),
    description: $I("science.writing.desc"),
    effectDesc: $I("science.writing.effectDesc"),
    flavor: $I("science.writing.flavor"),
    prices: [{ name: "science", val: 3600 }],
  },
  philosophy: {
    label: $I("science.philosophy.label"),
    description: $I("science.philosophy.desc"),
    effectDesc: $I("science.philosophy.effectDesc"),
    flavor: $I("science.philosophy.flavor"),
    prices: [{ name: "science", val: 9500 }],
  },
  machinery: {
    label: $I("science.machinery.label"),
    description: $I("science.machinery.desc"),
    effectDesc: $I("science.machinery.effectDesc"),
    prices: [{ name: "science", val: 15000 }],
  },
  steel: {
    label: $I("science.steel.label"),
    description: $I("science.steel.desc"),
    effectDesc: $I("science.steel.effectDesc"),
    prices: [{ name: "science", val: 12000 }],
  },
  theology: {
    label: $I("science.theology.label"),
    description: $I("science.theology.desc"),
    effectDesc: $I("science.theology.effectDesc"),
    flavor: $I("science.theology.flavor"),
    prices: [
      { name: "science", val: 20000 },
      { name: "manuscript", val: 35 },
    ],
  },
  astronomy: {
    label: $I("science.astronomy.label"),
    description: $I("science.astronomy.desc"),
    effectDesc: $I("science.astronomy.effectDesc"),
    prices: [
      { name: "science", val: 28000 },
      { name: "manuscript", val: 65 },
    ],
  },
  navigation: {
    label: $I("science.navigation.label"),
    description: $I("science.navigation.desc"),
    effectDesc: $I("science.navigation.effectDesc"),
    prices: [
      { name: "science", val: 35000 },
      { name: "manuscript", val: 100 },
    ],
  },
  architecture: {
    label: $I("science.architecture.label"),
    description: $I("science.architecture.desc"),
    effectDesc: $I("science.architecture.effectDesc"),
    flavor: $I("science.architecture.flavor"),
    prices: [
      { name: "science", val: 42000 },
      { name: "compedium", val: 10 },
    ],
  },
  physics: {
    label: $I("science.physics.label"),
    description: $I("science.physics.desc"),
    effectDesc: $I("science.physics.effectDesc"),
    prices: [
      { name: "science", val: 50000 },
      { name: "compedium", val: 35 },
    ],
  },
  metaphysics: {
    label: $I("science.metaphysics.label"),
    description: $I("science.metaphysics.desc"),
    effectDesc: $I("science.metaphysics.effectDesc"),
    prices: [
      { name: "unobtainium", val: 5 },
      { name: "science", val: 55000 },
    ],
  },
  chemistry: {
    label: $I("science.chemistry.label"),
    description: $I("science.chemistry.desc"),
    effectDesc: $I("science.chemistry.effectDesc"),
    prices: [
      { name: "science", val: 60000 },
      { name: "compedium", val: 50 },
    ],
  },
  acoustics: {
    label: $I("science.acoustics.label"),
    description: $I("science.acoustics.desc"),
    effectDesc: $I("science.acoustics.effectDesc"),
    prices: [
      { name: "science", val: 60000 },
      { name: "compedium", val: 60 },
    ],
  },
  drama: {
    label: $I("science.drama.label"),
    description: $I("science.drama.desc"),
    effectDesc: $I("science.drama.effectDesc"),
    prices: [
      { name: "science", val: 90000 },
      { name: "parchment", val: 5000 },
    ],
  },
  archeology: {
    label: $I("science.archeology.label"),
    description: $I("science.archeology.desc"),
    effectDesc: $I("science.archeology.effectDesc"),
    flavor: $I("science.archeology.flavor"),
    prices: [
      { name: "science", val: 65000 },
      { name: "compedium", val: 65 },
    ],
  },
  electricity: {
    label: $I("science.electricity.label"),
    description: $I("science.electricity.desc"),
    effectDesc: $I("science.electricity.effectDesc"),
    flavor: $I("science.electricity.flavor"),
    prices: [
      { name: "science", val: 75000 },
      { name: "compedium", val: 85 },
    ],
  },
  biology: {
    label: $I("science.biology.label"),
    description: $I("science.biology.desc"),
    effectDesc: $I("science.biology.effectDesc"),
    flavor: $I("science.biology.flavor"),
    prices: [
      { name: "science", val: 85000 },
      { name: "compedium", val: 100 },
    ],
  },
  biochemistry: {
    label: $I("science.biochemistry.label"),
    description: $I("science.biochemistry.desc"),
    effectDesc: $I("science.biochemistry.effectDesc"),
    flavor: $I("science.biochemistry.flavor"),
    prices: [
      { name: "science", val: 145000 },
      { name: "compedium", val: 500 },
    ],
  },
  genetics: {
    label: $I("science.genetics.label"),
    description: $I("science.genetics.desc"),
    effectDesc: $I("science.genetics.effectDesc"),
    flavor: $I("science.genetics.flavor"),
    prices: [
      { name: "science", val: 190000 },
      { name: "compedium", val: 1500 },
    ],
  },
  industrialization: {
    label: $I("science.industrialization.label"),
    description: $I("science.industrialization.desc"),
    effectDesc: $I("science.industrialization.effectDesc"),
    prices: [
      { name: "science", val: 100000 },
      { name: "blueprint", val: 25 },
    ],
  },
  mechanization: {
    label: $I("science.mechanization.label"),
    description: $I("science.mechanization.desc"),
    effectDesc: $I("science.mechanization.effectDesc"),
    prices: [
      { name: "science", val: 115000 },
      { name: "blueprint", val: 45 },
    ],
  },
  metalurgy: {
    label: $I("science.metalurgy.label"),
    description: $I("science.metalurgy.desc"),
    effectDesc: $I("science.metalurgy.effectDesc"),
    prices: [
      { name: "science", val: 125000 },
      { name: "blueprint", val: 60 },
    ],
  },
  combustion: {
    label: $I("science.combustion.label"),
    description: $I("science.combustion.desc"),
    effectDesc: $I("science.combustion.effectDesc"),
    prices: [
      { name: "science", val: 115000 },
      { name: "blueprint", val: 45 },
    ],
  },
  ecology: {
    label: $I("science.ecology.label"),
    description: $I("science.ecology.desc"),
    effectDesc: $I("science.ecology.effectDesc"),
    prices: [
      { name: "science", val: 125000 },
      { name: "blueprint", val: 55 },
    ],
  },
  electronics: {
    label: $I("science.electronics.label"),
    description: $I("science.electronics.desc"),
    effectDesc: $I("science.electronics.effectDesc"),
    prices: [
      { name: "science", val: 135000 },
      { name: "blueprint", val: 70 },
    ],
  },
  robotics: {
    label: $I("science.robotics.label"),
    description: $I("science.robotics.desc"),
    effectDesc: $I("science.robotics.effectDesc"),
    prices: [
      { name: "science", val: 140000 },
      { name: "blueprint", val: 80 },
    ],
  },
  ai: {
    label: $I("science.ai.label"),
    description: $I("science.ai.desc"),
    effectDesc: $I("science.ai.effectDesc"),
    prices: [
      { name: "science", val: 250000 },
      { name: "blueprint", val: 150 },
    ],
  },
  quantumCryptography: {
    label: $I("science.quantumCryptography.label"),
    description: $I("science.quantumCryptography.desc"),
    effectDesc: $I("science.quantumCryptography.effectDesc"),
    prices: [
      { name: "science", val: 1250000 },
      { name: "relic", val: 1024 },
    ],
  },
  blackchain: {
    label: $I("science.blackchain.label"),
    description: $I("science.blackchain.desc"),
    effectDesc: $I("science.blackchain.effectDesc"),
    prices: [
      { name: "science", val: 5000000 },
      { name: "relic", val: 4096 },
    ],
  },
  nuclearFission: {
    label: $I("science.nuclearFission.label"),
    description: $I("science.nuclearFission.desc"),
    effectDesc: $I("science.nuclearFission.effectDesc"),
    prices: [
      { name: "science", val: 150000 },
      { name: "blueprint", val: 100 },
    ],
  },
  rocketry: {
    label: $I("science.rocketry.label"),
    description: $I("science.rocketry.desc"),
    effectDesc: $I("science.rocketry.effectDesc"),
    prices: [
      { name: "science", val: 175000 },
      { name: "blueprint", val: 125 },
    ],
  },
  oilProcessing: {
    label: $I("science.oilProcessing.label"),
    description: $I("science.oilProcessing.desc"),
    effectDesc: $I("science.oilProcessing.effectDesc"),
    prices: [
      { name: "science", val: 215000 },
      { name: "blueprint", val: 150 },
    ],
  },
  sattelites: {
    label: $I("science.sattelites.label"),
    description: $I("science.sattelites.desc"),
    effectDesc: $I("science.sattelites.effectDesc"),
    flavor: $I("science.sattelites.flavor"),
    prices: [
      { name: "science", val: 190000 },
      { name: "blueprint", val: 125 },
    ],
  },
  orbitalEngineering: {
    label: $I("science.orbitalEngineering.label"),
    description: $I("science.orbitalEngineering.desc"),
    effectDesc: $I("science.orbitalEngineering.effectDesc"),
    prices: [
      { name: "science", val: 250000 },
      { name: "blueprint", val: 250 },
    ],
  },
  thorium: {
    label: $I("science.thorium.label"),
    description: $I("science.thorium.desc"),
    effectDesc: $I("science.thorium.effectDesc"),
    prices: [
      { name: "science", val: 375000 },
      { name: "blueprint", val: 375 },
    ],
  },
  exogeology: {
    label: $I("science.exogeology.label"),
    description: $I("science.exogeology.desc"),
    effectDesc: $I("science.exogeology.effectDesc"),
    prices: [
      { name: "science", val: 275000 },
      { name: "blueprint", val: 250 },
    ],
  },
  advExogeology: {
    label: $I("science.advExogeology.label"),
    description: $I("science.advExogeology.desc"),
    effectDesc: $I("science.advExogeology.effectDesc"),
    prices: [
      { name: "science", val: 325000 },
      { name: "blueprint", val: 350 },
    ],
  },
  nanotechnology: {
    label: $I("science.nanotechnology.label"),
    description: $I("science.nanotechnology.desc"),
    effectDesc: $I("science.nanotechnology.effectDesc"),
    prices: [
      { name: "science", val: 200000 },
      { name: "blueprint", val: 150 },
    ],
  },
  superconductors: {
    label: $I("science.superconductors.label"),
    description: $I("science.superconductors.desc"),
    effectDesc: $I("science.superconductors.effectDesc"),
    prices: [
      { name: "science", val: 225000 },
      { name: "blueprint", val: 175 },
    ],
  },
  antimatter: {
    label: $I("science.antimatter.label"),
    description: $I("science.antimatter.desc"),
    effectDesc: $I("science.antimatter.effectDesc"),
    prices: [
      { name: "science", val: 500000 },
      { name: "antimatter", val: 1 },
      { name: "relic", val: 1 },
    ],
  },
  terraformation: {
    label: $I("science.terraformation.label"),
    description: $I("science.terraformation.desc"),
    effectDesc: $I("science.terraformation.effectDesc"),
    prices: [
      { name: "science", val: 750000 },
      { name: "relic", val: 5 },
    ],
  },
  hydroponics: {
    label: $I("science.hydroponics.label"),
    description: $I("science.hydroponics.desc"),
    effectDesc: $I("science.hydroponics.effectDesc"),
    prices: [
      { name: "science", val: 1000000 },
      { name: "relic", val: 25 },
    ],
  },
  exogeophysics: {
    label: $I("science.exogeophysics.label"),
    description: $I("science.exogeophysics.desc"),
    effectDesc: $I("science.exogeophysics.effectDesc"),
    prices: [
      { name: "science", val: 25000000 },
      { name: "relic", val: 500 },
    ],
  },
  particlePhysics: {
    label: $I("science.particlePhysics.label"),
    description: $I("science.particlePhysics.desc"),
    effectDesc: $I("science.particlePhysics.effectDesc"),
    flavor: $I("science.particlePhysics.flavor"),
    prices: [
      { name: "science", val: 185000 },
      { name: "blueprint", val: 135 },
    ],
  },
  dimensionalPhysics: {
    label: $I("science.dimensionalPhysics.label"),
    description: $I("science.dimensionalPhysics.desc"),
    effectDesc: $I("science.dimensionalPhysics.effectDesc"),
    prices: [{ name: "science", val: 235000 }],
  },
  artificialGravity: {
    label: $I("science.artificialGravity.label"),
    description: $I("science.artificialGravity.desc"),
    effectDesc: $I("science.artificialGravity.effectDesc"),
    flavor: $I("science.artificialGravity.flavor"),
    prices: [{ name: "science", val: 320000 }],
  },
  chronophysics: {
    label: $I("science.chronophysics.label"),
    description: $I("science.chronophysics.desc"),
    effectDesc: $I("science.chronophysics.effectDesc"),
    prices: [
      { name: "science", val: 250000 },
      { name: "timeCrystal", val: 5 },
    ],
  },
  tachyonTheory: {
    label: $I("science.tachyonTheory.label"),
    description: $I("science.tachyonTheory.desc"),
    effectDesc: $I("science.tachyonTheory.effectDesc"),
    prices: [
      { name: "science", val: 750000 },
      { name: "timeCrystal", val: 25 },
      { name: "relic", val: 1 },
    ],
  },
  cryptotheology: {
    label: $I("science.cryptotheology.label"),
    description: $I("science.cryptotheology.desc"),
    effectDesc: $I("science.cryptotheology.effectDesc"),
    prices: [
      { name: "science", val: 650000 },
      { name: "relic", val: 5 },
    ],
  },
  voidSpace: {
    label: $I("science.voidSpace.label"),
    description: $I("science.voidSpace.desc"),
    effectDesc: $I("science.voidSpace.effectDesc"),
    prices: [
      { name: "science", val: 800000 },
      { name: "timeCrystal", val: 30 },
      { name: "void", val: 100 },
    ],
  },
  paradoxalKnowledge: {
    label: $I("science.paradoxalKnowledge.label"),
    description: $I("science.paradoxalKnowledge.desc"),
    effectDesc: $I("science.paradoxalKnowledge.effectDesc"),
    flavor: $I("science.paradoxalKnowledge.flavor"),
    prices: [
      { name: "science", val: 1000000 },
      { name: "timeCrystal", val: 40 },
      { name: "void", val: 250 },
    ],
  },
};

class TechData {
  static getLabel(name: TechId): string {
    return techEntries[name].label;
  }

  static getDescription(name: TechId): string {
    return techEntries[name].description;
  }

  static getEffectDesc(name: TechId): string {
    return techEntries[name].effectDesc;
  }

  static getFlavor(name: TechId): string | undefined {
    return techEntries[name].flavor;
  }

  static getPrices(name: TechId): ResourcePrice[] {
    return techEntries[name].prices;
  }
}

window.TechData = TechData;

export default TechData;
