import type { ButtonTooltipOptions } from "./ButtonTooltipController";
import { MetadataTooltipController } from "./MetadataTooltipController";

export class BuildingStackableTooltipController extends MetadataTooltipController {
  constructor(options: ButtonTooltipOptions = {}) {
    super({ simplePrices: false, multiplyEffects: true, ...options });
  }
}

export default BuildingStackableTooltipController;
