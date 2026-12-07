import { NotStackableBtnController } from "../NotStackableBtnController";

export class PrestigeBtnController extends NotStackableBtnController<
  ButtonOptions,
  PrestigeBtnModel
> {
  getMetadata(model: PrestigeBtnModel): UpgradeMetadata {
    return this.game.prestige.getPerk(model.options.id);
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

  protected updateVisible(model: PrestigeBtnModel): void {
    const meta = model.metadata;
    model.visible =
      (meta.unlocked ?? false) &&
      (meta.researched || this.game.science.get("metaphysics").researched);

    if (meta.researched && this.game.prestige.hideResearched) {
      model.visible = false;
    }
  }
}

interface PrestigeBtnModel extends ButtonModel<PrestigeButtonOptions> {
  metadata: UpgradeMetadata;
}
