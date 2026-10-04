import { BuildingNotStackableBtnController } from "../BuildingNotStackableBtnController";

export class TechButtonController extends BuildingNotStackableBtnController<
  TechButtonOptions,
  TechBtnModel
> {
  defaults(): BuildingBtnModel {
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

  getPrices(model: TechBtnModel): ResourcePrice[] {
    // I want to avoid duplicate code if possible
    return this.game.science.getPrices(model.metadata);
  }

  updateVisible(model: TechBtnModel): void {
    const meta = model.metadata;
    model.visible = meta.unlocked as boolean;

    if (meta.researched && this.game.science.hideResearched) {
      model.visible = false;
    }
  }
}

registerClass(
  "com.nuclearunicorn.game.ui.TechButtonController",
  TechButtonController,
);
