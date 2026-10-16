import { ButtonController } from "../ButtonController";
import { ButtonTooltipController } from "../../tooltips/ButtonTooltipController";

export class VillageButtonController extends ButtonController {
  protected createTooltipController(): ButtonTooltipController {
    return new ButtonTooltipController({ simplePrices: false });
  }

  defaults(): ButtonModel {
    const result = super.defaults();
    result.hasResourceHover = true;
    return result;
  }
}
