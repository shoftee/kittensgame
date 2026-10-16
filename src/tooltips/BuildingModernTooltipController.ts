import BuildingData from "../data/building-data";
import { BuildingStackableTooltipController } from "./BuildingStackableTooltipController";

export class BuildingModernTooltipController extends BuildingStackableTooltipController {
  getFlavor(model: BuildingBtnModernModel): string | undefined {
    return BuildingData.getFlavor(
      model.metadata.name,
      model.metadata.stage,
      game,
    );
  }
}

export default BuildingModernTooltipController;
