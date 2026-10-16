import BuildingData from "../data/building-data";
import { MetadataTooltipController } from "./MetadataTooltipController";

export class BuildingModernTooltipController extends MetadataTooltipController {
  getFlavor(model: BuildingBtnModernModel): string | undefined {
    return BuildingData.getFlavor(
      model.metadata.name,
      model.metadata.stage,
      game,
    );
  }
}

export default BuildingModernTooltipController;
