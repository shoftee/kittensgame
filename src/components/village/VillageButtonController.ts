import { ButtonController } from "../ButtonController";

export class VillageButtonController extends ButtonController {
  defaults(): ButtonModel {
    const result = super.defaults();
    result.simplePrices = false;
    result.hasResourceHover = true;
    return result;
  }
}
