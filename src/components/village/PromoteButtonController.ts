import { VillageButtonController } from "./VillageButtonController";

export class PromoteButtonController extends VillageButtonController {
  getName(_model: ButtonModel): string {
    return $I("village.btn.promote");
  }

  getDescription(_model: ButtonModel): string {
    return $I("village.btn.promote.desc");
  }

  protected updateVisible(model: ButtonModel): void {
    model.visible =
      Boolean(this.game.village.leader) &&
      this.game.village.canHaveLeaderOrPromote();
  }

  buyItem(_model: ButtonModel, event?: Event): BuyItemResult {
    const modifiers = event as MouseEvent | undefined;
    if (modifiers?.shiftKey || modifiers?.ctrlKey || modifiers?.metaKey) {
      this.game.village.promoteKittensRepeatedly();
    } else {
      this.game.village.promoteKittens();
    }
    return {
      itemBought: true,
      reason: "paid-for",
    };
  }
}
