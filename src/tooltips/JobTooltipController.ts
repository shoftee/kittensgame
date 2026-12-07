import { ButtonTooltipController } from "./ButtonTooltipController";

export class JobTooltipController extends ButtonTooltipController {
  getEffects(model: JobBtnModel): JobModifiers {
    return model.job.modifiers;
  }

  getFlavor(model: JobBtnModel): string | undefined {
    return model.job.flavor;
  }
}

export default JobTooltipController;
