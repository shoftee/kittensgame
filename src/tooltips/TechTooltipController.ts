import TechData from "../data/tech-data";
import { MetadataTooltipController } from "./MetadataTooltipController";

export class TechTooltipController extends MetadataTooltipController {
  getFlavor(model: TechBtnModel): string {
    return TechData.getFlavor(model.metadata.name) ?? "";
  }
}

export default TechTooltipController;
