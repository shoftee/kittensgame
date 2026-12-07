import { VillageButtonController } from "./VillageButtonController";

export class OptimizeJobsButtonController extends VillageButtonController {
  getName(_model: ButtonModel): string {
    return $I("village.btn.manage");
  }

  getDescription(_model: ButtonModel): string {
    return $I("village.btn.manage.desc");
  }

  protected updateVisible(model: ButtonModel): void {
    model.visible =
      Boolean(this.game.village.leader) &&
      this.game.village.canHaveLeaderOrPromote();
  }

  buyItem(_model: ButtonModel, _event?: Event): BuyItemResult {
    this.game.village.optimizeJobs();
    return {
      itemBought: true,
      reason: "item-is-free",
    };
  }
}
