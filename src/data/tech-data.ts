import type { TextEntry } from "./text";

interface TechText extends TextEntry {
  label: string;
  description: string;
  effectDesc: string;
  flavor?: string;
}

const techTexts: Record<TechId, TechText> = {
  calendar: {
    label: $I("science.calendar.label"),
    description: $I("science.calendar.desc"),
    effectDesc: $I("science.calendar.effectDesc"),
    flavor: $I("science.calendar.flavor"),
  },
  agriculture: {
    label: $I("science.agriculture.label"),
    description: $I("science.agriculture.desc"),
    effectDesc: $I("science.agriculture.effectDesc"),
    flavor: $I("science.agriculture.flavor"),
  },
  archery: {
    label: $I("science.archery.label"),
    description: $I("science.archery.desc"),
    effectDesc: $I("science.archery.effectDesc"),
    flavor: $I("science.archery.flavor"),
  },
  mining: {
    label: $I("science.mining.label"),
    description: $I("science.mining.desc"),
    effectDesc: $I("science.mining.effectDesc"),
    flavor: $I("science.mining.flavor"),
  },
  metal: {
    label: $I("science.metal.label"),
    description: $I("science.metal.desc"),
    effectDesc: $I("science.metal.effectDesc"),
  },
  animal: {
    label: $I("science.animal.label"),
    description: $I("science.animal.desc"),
    effectDesc: $I("science.animal.effectDesc"),
  },
  brewery: {
    label: $I("science.brewery.label"),
    description: $I("science.brewery.desc"),
    effectDesc: $I("science.brewery.effectDesc"),
  },
  civil: {
    label: $I("science.civil.label"),
    description: $I("science.civil.desc"),
    effectDesc: $I("science.civil.effectDesc"),
    flavor: $I("science.civil.flavor"),
  },
  math: {
    label: $I("science.math.label"),
    description: $I("science.math.desc"),
    effectDesc: $I("science.math.effectDesc"),
    flavor: $I("science.math.flavor"),
  },
  construction: {
    label: $I("science.construction.label"),
    description: $I("science.construction.desc"),
    effectDesc: $I("science.construction.effectDesc"),
    flavor: $I("science.construction.flavor"),
  },
  engineering: {
    label: $I("science.engineering.label"),
    description: $I("science.engineering.desc"),
    effectDesc: $I("science.engineering.effectDesc"),
  },
  currency: {
    label: $I("science.currency.label"),
    description: $I("science.currency.desc"),
    effectDesc: $I("science.currency.effectDesc"),
  },
  writing: {
    label: $I("science.writing.label"),
    description: $I("science.writing.desc"),
    effectDesc: $I("science.writing.effectDesc"),
    flavor: $I("science.writing.flavor"),
  },
  philosophy: {
    label: $I("science.philosophy.label"),
    description: $I("science.philosophy.desc"),
    effectDesc: $I("science.philosophy.effectDesc"),
    flavor: $I("science.philosophy.flavor"),
  },
  machinery: {
    label: $I("science.machinery.label"),
    description: $I("science.machinery.desc"),
    effectDesc: $I("science.machinery.effectDesc"),
  },
  steel: {
    label: $I("science.steel.label"),
    description: $I("science.steel.desc"),
    effectDesc: $I("science.steel.effectDesc"),
  },
  theology: {
    label: $I("science.theology.label"),
    description: $I("science.theology.desc"),
    effectDesc: $I("science.theology.effectDesc"),
    flavor: $I("science.theology.flavor"),
  },
  astronomy: {
    label: $I("science.astronomy.label"),
    description: $I("science.astronomy.desc"),
    effectDesc: $I("science.astronomy.effectDesc"),
  },
  navigation: {
    label: $I("science.navigation.label"),
    description: $I("science.navigation.desc"),
    effectDesc: $I("science.navigation.effectDesc"),
  },
  architecture: {
    label: $I("science.architecture.label"),
    description: $I("science.architecture.desc"),
    effectDesc: $I("science.architecture.effectDesc"),
    flavor: $I("science.architecture.flavor"),
  },
  physics: {
    label: $I("science.physics.label"),
    description: $I("science.physics.desc"),
    effectDesc: $I("science.physics.effectDesc"),
  },
  metaphysics: {
    label: $I("science.metaphysics.label"),
    description: $I("science.metaphysics.desc"),
    effectDesc: $I("science.metaphysics.effectDesc"),
  },
  chemistry: {
    label: $I("science.chemistry.label"),
    description: $I("science.chemistry.desc"),
    effectDesc: $I("science.chemistry.effectDesc"),
  },
  acoustics: {
    label: $I("science.acoustics.label"),
    description: $I("science.acoustics.desc"),
    effectDesc: $I("science.acoustics.effectDesc"),
  },
  drama: {
    label: $I("science.drama.label"),
    description: $I("science.drama.desc"),
    effectDesc: $I("science.drama.effectDesc"),
  },
  archeology: {
    label: $I("science.archeology.label"),
    description: $I("science.archeology.desc"),
    effectDesc: $I("science.archeology.effectDesc"),
    flavor: $I("science.archeology.flavor"),
  },
  electricity: {
    label: $I("science.electricity.label"),
    description: $I("science.electricity.desc"),
    effectDesc: $I("science.electricity.effectDesc"),
    flavor: $I("science.electricity.flavor"),
  },
  biology: {
    label: $I("science.biology.label"),
    description: $I("science.biology.desc"),
    effectDesc: $I("science.biology.effectDesc"),
    flavor: $I("science.biology.flavor"),
  },
  biochemistry: {
    label: $I("science.biochemistry.label"),
    description: $I("science.biochemistry.desc"),
    effectDesc: $I("science.biochemistry.effectDesc"),
    flavor: $I("science.biochemistry.flavor"),
  },
  genetics: {
    label: $I("science.genetics.label"),
    description: $I("science.genetics.desc"),
    effectDesc: $I("science.genetics.effectDesc"),
    flavor: $I("science.genetics.flavor"),
  },
  industrialization: {
    label: $I("science.industrialization.label"),
    description: $I("science.industrialization.desc"),
    effectDesc: $I("science.industrialization.effectDesc"),
  },
  mechanization: {
    label: $I("science.mechanization.label"),
    description: $I("science.mechanization.desc"),
    effectDesc: $I("science.mechanization.effectDesc"),
  },
  metalurgy: {
    label: $I("science.metalurgy.label"),
    description: $I("science.metalurgy.desc"),
    effectDesc: $I("science.metalurgy.effectDesc"),
  },
  combustion: {
    label: $I("science.combustion.label"),
    description: $I("science.combustion.desc"),
    effectDesc: $I("science.combustion.effectDesc"),
  },
  ecology: {
    label: $I("science.ecology.label"),
    description: $I("science.ecology.desc"),
    effectDesc: $I("science.ecology.effectDesc"),
  },
  electronics: {
    label: $I("science.electronics.label"),
    description: $I("science.electronics.desc"),
    effectDesc: $I("science.electronics.effectDesc"),
  },
  robotics: {
    label: $I("science.robotics.label"),
    description: $I("science.robotics.desc"),
    effectDesc: $I("science.robotics.effectDesc"),
  },
  ai: {
    label: $I("science.ai.label"),
    description: $I("science.ai.desc"),
    effectDesc: $I("science.ai.effectDesc"),
  },
  quantumCryptography: {
    label: $I("science.quantumCryptography.label"),
    description: $I("science.quantumCryptography.desc"),
    effectDesc: $I("science.quantumCryptography.effectDesc"),
  },
  blackchain: {
    label: $I("science.blackchain.label"),
    description: $I("science.blackchain.desc"),
    effectDesc: $I("science.blackchain.effectDesc"),
  },
  nuclearFission: {
    label: $I("science.nuclearFission.label"),
    description: $I("science.nuclearFission.desc"),
    effectDesc: $I("science.nuclearFission.effectDesc"),
  },
  rocketry: {
    label: $I("science.rocketry.label"),
    description: $I("science.rocketry.desc"),
    effectDesc: $I("science.rocketry.effectDesc"),
  },
  oilProcessing: {
    label: $I("science.oilProcessing.label"),
    description: $I("science.oilProcessing.desc"),
    effectDesc: $I("science.oilProcessing.effectDesc"),
  },
  sattelites: {
    label: $I("science.sattelites.label"),
    description: $I("science.sattelites.desc"),
    effectDesc: $I("science.sattelites.effectDesc"),
    flavor: $I("science.sattelites.flavor"),
  },
  orbitalEngineering: {
    label: $I("science.orbitalEngineering.label"),
    description: $I("science.orbitalEngineering.desc"),
    effectDesc: $I("science.orbitalEngineering.effectDesc"),
  },
  thorium: {
    label: $I("science.thorium.label"),
    description: $I("science.thorium.desc"),
    effectDesc: $I("science.thorium.effectDesc"),
  },
  exogeology: {
    label: $I("science.exogeology.label"),
    description: $I("science.exogeology.desc"),
    effectDesc: $I("science.exogeology.effectDesc"),
  },
  advExogeology: {
    label: $I("science.advExogeology.label"),
    description: $I("science.advExogeology.desc"),
    effectDesc: $I("science.advExogeology.effectDesc"),
  },
  nanotechnology: {
    label: $I("science.nanotechnology.label"),
    description: $I("science.nanotechnology.desc"),
    effectDesc: $I("science.nanotechnology.effectDesc"),
  },
  superconductors: {
    label: $I("science.superconductors.label"),
    description: $I("science.superconductors.desc"),
    effectDesc: $I("science.superconductors.effectDesc"),
  },
  antimatter: {
    label: $I("science.antimatter.label"),
    description: $I("science.antimatter.desc"),
    effectDesc: $I("science.antimatter.effectDesc"),
  },
  terraformation: {
    label: $I("science.terraformation.label"),
    description: $I("science.terraformation.desc"),
    effectDesc: $I("science.terraformation.effectDesc"),
  },
  hydroponics: {
    label: $I("science.hydroponics.label"),
    description: $I("science.hydroponics.desc"),
    effectDesc: $I("science.hydroponics.effectDesc"),
  },
  exogeophysics: {
    label: $I("science.exogeophysics.label"),
    description: $I("science.exogeophysics.desc"),
    effectDesc: $I("science.exogeophysics.effectDesc"),
  },
  particlePhysics: {
    label: $I("science.particlePhysics.label"),
    description: $I("science.particlePhysics.desc"),
    effectDesc: $I("science.particlePhysics.effectDesc"),
    flavor: $I("science.particlePhysics.flavor"),
  },
  dimensionalPhysics: {
    label: $I("science.dimensionalPhysics.label"),
    description: $I("science.dimensionalPhysics.desc"),
    effectDesc: $I("science.dimensionalPhysics.effectDesc"),
  },
  artificialGravity: {
    label: $I("science.artificialGravity.label"),
    description: $I("science.artificialGravity.desc"),
    effectDesc: $I("science.artificialGravity.effectDesc"),
    flavor: $I("science.artificialGravity.flavor"),
  },
  chronophysics: {
    label: $I("science.chronophysics.label"),
    description: $I("science.chronophysics.desc"),
    effectDesc: $I("science.chronophysics.effectDesc"),
  },
  tachyonTheory: {
    label: $I("science.tachyonTheory.label"),
    description: $I("science.tachyonTheory.desc"),
    effectDesc: $I("science.tachyonTheory.effectDesc"),
  },
  cryptotheology: {
    label: $I("science.cryptotheology.label"),
    description: $I("science.cryptotheology.desc"),
    effectDesc: $I("science.cryptotheology.effectDesc"),
  },
  voidSpace: {
    label: $I("science.voidSpace.label"),
    description: $I("science.voidSpace.desc"),
    effectDesc: $I("science.voidSpace.effectDesc"),
  },
  paradoxalKnowledge: {
    label: $I("science.paradoxalKnowledge.label"),
    description: $I("science.paradoxalKnowledge.desc"),
    effectDesc: $I("science.paradoxalKnowledge.effectDesc"),
    flavor: $I("science.paradoxalKnowledge.flavor"),
  },
};

class TechData {
  static getLabel(name: TechId): string | undefined {
    return techTexts[name]?.label;
  }

  static getDescription(name: TechId): string | undefined {
    return techTexts[name]?.description;
  }

  static getEffectDesc(name: TechId): string | undefined {
    return techTexts[name]?.effectDesc;
  }

  static getFlavor(name: TechId): string | undefined {
    return techTexts[name]?.flavor;
  }
}

window.TechData = TechData;

export default TechData;
