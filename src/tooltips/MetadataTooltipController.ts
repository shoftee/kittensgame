import { ButtonTooltipController } from "./ButtonTooltipController";

type ProjectableMetadata = MetadataSource & {
  on?: number;
  updateEffects?: (meta: unknown, game: GamePage) => void;
};

export class MetadataTooltipController extends ButtonTooltipController {
  protected getMetadataSource(model: ButtonTooltipModel): ProjectableMetadata {
    return model.metadata as unknown as ProjectableMetadata;
  }

  getFlavor(model: ButtonTooltipModel): string | undefined {
    return this.getMetadataSource(model).flavor;
  }

  getEffects(model: ButtonTooltipModel): Record<string, number> | undefined {
    return this.getMetadataSource(model).effects;
  }

  getTotalEffects(
    model: ButtonTooltipModel,
  ): Record<string, number> | undefined {
    return this.getMetadataSource(model).totalEffectsCached;
  }

  projectEffectValue(
    model: ButtonTooltipModel,
    effectName: string,
    currentValue: number,
  ): number {
    const underlying = this.getMetadataSource(model);
    if (!underlying.updateEffects) {
      return currentValue;
    }

    const effects = underlying.effects as Record<string, number>;
    underlying.on = (underlying.on ?? 0) + 1;
    underlying.updateEffects(underlying, game);
    game.calendar.cycleEffectsBasics(effects, underlying.name);
    const nextEffectValue = effects[effectName];
    underlying.on = (underlying.on ?? 0) - 1;
    underlying.updateEffects(underlying, game);
    game.calendar.cycleEffectsBasics(effects, underlying.name);

    if (!nextEffectValue) {
      return currentValue;
    }
    return (
      nextEffectValue * ((underlying.on ?? 0) + 1) -
      currentValue * (underlying.on ?? 0)
    );
  }
}

export default MetadataTooltipController;
