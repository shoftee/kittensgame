import { ButtonController } from "../ButtonController";
import { ButtonTooltipController } from "../../tooltips/ButtonTooltipController";

export class SendExplorersButtonController extends ButtonController {
  protected createTooltipController(): ButtonTooltipController {
    return new ButtonTooltipController({ simplePrices: false });
  }

  defaults(): ButtonModel {
    const result = super.defaults();
    result.hasResourceHover = true;
    return result;
  }

  getName(_model: ButtonModel): string {
    return $I("trade.send.explorers");
  }

  getDescription(_model: ButtonModel): string {
    return $I("trade.send.explorers.desc");
  }

  protected getRecipeKey(_model: ButtonModel): FulfillmentKey {
    return "action:sendExplorers";
  }

  getPrices(_model: ButtonModel): ResourcePrice[] {
    return [{ name: "manpower", val: 1000 }];
  }

  clickHandler(_model: ButtonModel, _event?: Event): void {
    const dip = this.game.diplomacy;
    const race = dip.unlockRandomRace();

    if (race) {
      this.game.msg($I("trade.new.civ"), "notice");
    } else {
      let hint = "";
      if (!dip.get("nagas").unlocked) {
        hint = $I("trade.new.hint.nagas");
      } else if (!dip.get("zebras").unlocked) {
        hint = $I("trade.new.hint.zebras");
      } else if (!dip.get("spiders").unlocked) {
        hint = $I("trade.new.hint.spiders");
      } else if (!dip.get("dragons").unlocked) {
        hint = $I("trade.new.hint.dragons");
      } else {
        hint = $I("trade.new.hint.end"); //AHAHA NO
      }

      this.game.msg($I("trade.new.failure", [hint]));
      this.game.resPool.addResEvent("manpower", 950);
    }
    this.game.render();
  }
}
