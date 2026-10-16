import { BuildingStackableBtnController } from "../BuildingStackableBtnController";

export class TranscendenceBtnController extends BuildingStackableBtnController<
  TranscendenceBtnModel,
  TranscendenceUpgradeMetadata
> {
  getMetaChangedEvent(): string {
    return "religion/transcendenceUpgradeChanged";
  }

  getMetadata(model: TranscendenceBtnModel): TranscendenceUpgradeMetadata {
    if (!model.metaCached) {
      model.metaCached = this.game.religion.getTU(model.options.id);
    }
    return model.metaCached;
  }
}

registerClass(
  "classes.ui.TranscendenceBtnController",
  TranscendenceBtnController,
);
