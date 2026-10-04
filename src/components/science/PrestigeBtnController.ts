import { BuildingNotStackableBtnController } from "../BuildingNotStackableBtnController";

export class PrestigeBtnController extends BuildingNotStackableBtnController<
  ButtonOptions,
  PrestigeBtnModel
> {
  getMetadata(model: PrestigeBtnModel): UpgradeMetadata {
    if (!model.metaCached) {
      model.metaCached = this.game.prestige.getPerk(
        model.options.id as string,
      ) as UpgradeMetadata;
    }
    return model.metaCached;
  }

  buyItem(model: PrestigeBtnModel, event?: Event): BuyItemResult {
    if (this.game.science.get("metaphysics").researched) {
      return super.buyItem(model, event);
    } else {
      return {
        itemBought: false,
        reason: "not-unlocked",
      };
    }
  }

  updateVisible(model: PrestigeBtnModel): void {
    const meta = model.metadata;
    model.visible =
      meta.unlocked &&
      (meta.researched || this.game.science.get("metaphysics").researched);

    if (meta.researched && this.game.prestige.hideResearched) {
      model.visible = false;
    }
  }
}

interface PrestigeBtnModel extends BuildingBtnModel {
  metaCached?: UpgradeMetadata;
}
