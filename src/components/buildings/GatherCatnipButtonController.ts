import { ButtonController } from "../ButtonController";

export class GatherCatnipButtonController extends ButtonController {
  getName(_model: ButtonModel): string {
    return $I("buildings.gatherCatnip.label");
  }

  getDescription(_model: ButtonModel): string {
    return $I("buildings.gatherCatnip.desc");
  }

  buyItem(_model: ButtonModel, _event?: Event): BuyItemResult {
    const self = this;
    clearTimeout(this.game.gatherTimeoutHandler);
    this.game.gatherTimeoutHandler = setTimeout(function () {
      self.game.gatherClicks = 0;
    }, 2500); // 2.5 sec

    this.game.gatherClicks++;
    if (this.game.gatherClicks >= 2500 && !this.game.ironWill) {
      this.game.gatherClicks = 0;
      this.game.cheatMode = true;
    }

    this.game.bld.gatherCatnip();
    return {
      itemBought: true,
      // It costs no resources to gather catnip, so we can't fail to buy it
      reason: "item-is-free",
    };
  }

  getLinks(
    model: ButtonModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}
