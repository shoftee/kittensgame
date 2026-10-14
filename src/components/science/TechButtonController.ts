import TechData from "../../data/tech-data";
import { NotStackableBtnController } from "../NotStackableBtnController";

export class TechButtonController extends NotStackableBtnController<
  TechButtonOptions,
  TechBtnModel
> {
  defaults(): TechBtnModel {
    const result = super.defaults();
    result.tooltipName = true;
    result.simplePrices = false;
    return result;
  }

  getType(): "tech" {
    return "tech";
  }

  getMetadata(model: TechBtnModel): Tech {
    if (!model.metaCached) {
      model.metaCached = this.game.science.get(model.options.id);
    }
    return model.metaCached;
  }

  getLabel(model: TechBtnModel): string | undefined {
    return TechData.getLabel(model.metadata.name);
  }

  getDescription(model: TechBtnModel): string {
    const description = TechData.getDescription(model.metadata.name) ?? "";
    const effectDesc = TechData.getEffectDesc(model.metadata.name);
    if (effectDesc && model.metadata.researched) {
      return description + "<br>" + $I("res.effect") + ": " + effectDesc;
    }
    return description;
  }

  getFlavor(model: TechBtnModel): string {
    return TechData.getFlavor(model.metadata.name) ?? "";
  }

  getPrices(model: TechBtnModel): ResourcePrice[] {
    // I want to avoid duplicate code if possible
    return this.game.science.getPrices(model.metadata);
  }

  updateVisible(model: TechBtnModel): void {
    const meta = model.metadata;
    model.visible = meta.unlocked;

    if (meta.researched && this.game.science.hideResearched) {
      model.visible = false;
    }
  }
}

registerClass(
  "com.nuclearunicorn.game.ui.TechButtonController",
  TechButtonController,
);
