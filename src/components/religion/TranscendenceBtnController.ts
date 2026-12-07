import { BuildingStackableBtnController } from "../BuildingStackableBtnController";

export class TranscendenceBtnController extends BuildingStackableBtnController<
  TranscendenceBtnModel,
  TranscendenceUpgradeMetadata
> {
  getMetaChangedEvent(): string {
    return "religion/transcendenceUpgradeChanged";
  }

  protected getRecipeKey(model: TranscendenceBtnModel): FulfillmentKey {
    return `tu:${model.metadata.name}`;
  }

  getMetadata(model: TranscendenceBtnModel): TranscendenceUpgradeMetadata {
    return this.game.religion.getTU(model.options.id);
  }
}

registerClass(
  "classes.ui.TranscendenceBtnController",
  TranscendenceBtnController,
);
