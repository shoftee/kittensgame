import { BuildingModernTooltipController } from "./BuildingModernTooltipController";

export class StagingBldTooltipController extends BuildingModernTooltipController {
  getEffects(
    model: StagingBldBtnModel<StagingBldButtonOptions>,
  ): Record<string, number> | undefined {
    let effects = model.metadata.effects;
    const stages = model.metadata.stages;
    const currentStage = stages[model.metadata.stage];
    if (currentStage && currentStage.effects) {
      effects = currentStage.effects;
    }
    return effects;
  }

  getTotalEffects(
    model: StagingBldBtnModel<StagingBldButtonOptions>,
  ): Record<string, number> | undefined {
    return game.bld.get(model.metadata.name).totalEffectsCached;
  }
}

export default StagingBldTooltipController;
