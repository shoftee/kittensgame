import { VillageButtonController } from "./VillageButtonController";

export class RedeemGiftButtonController extends VillageButtonController {
  getName(_model: ButtonModel): string {
    return $I("village.btn.unwrap");
  }

  getDescription(_model: ButtonModel): string {
    return "";
  }

  protected updateVisible(model: ButtonModel): void {
    const elderBox = this.game.resPool.get("elderBox");
    model.visible =
      !this.game.isEldermass() && elderBox.value > 0 && !elderBox.isHidden;
  }

  buyItem(_model: ButtonModel, _event?: Event): BuyItemResult {
    this.game.ui.confirm("", $I("village.btn.unwrap.confirmation.msg"), () => {
      this.game.redeemGift();
    });
    return {
      itemBought: true,
      reason: "item-is-free",
    };
  }
}
