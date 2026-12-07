import * as React from "react";

import { ButtonController } from "../ButtonController";
import { ButtonTooltipController } from "../../tooltips/ButtonTooltipController";
import WButtonLabel from "../WButtonLabel";

export class PayDebtBtnController extends ButtonController {
  protected createTooltipController(): ButtonTooltipController {
    return new ButtonTooltipController({ showName: true, simplePrices: false });
  }

  defaults(): ButtonModel {
    const result = super.defaults();
    result.hasResourceHover = true;
    return result;
  }

  getName(_model: ButtonModel): React.ReactNode {
    return <WButtonLabel text={$I("religion.pact.payDebt.label")} />;
  }

  getDescription(_model: ButtonModel): string {
    return $I("religion.pact.payDebt.desc");
  }

  protected getRecipeKey(_model: ButtonModel): FulfillmentKey {
    return "action:payDebt";
  }

  getPrices(_model: ButtonModel): ResourcePrice[] {
    return [
      {
        name: "necrocorn",
        val: this.game.religion.pactsManager.getDebtPaymentPrice(),
      },
    ];
  }

  protected updateEnabled(model: ButtonModel): void {
    super.updateEnabled(model);
    model.enabled =
      model.enabled && this.game.religion.pactsManager.canPayDebt();
  }

  protected updateVisible(model: ButtonModel): void {
    model.visible =
      this.game.religion.pactsManager.canPayDebt() || this.game.devMode;
  }

  payPrice(_model: ButtonModel): void {
    this.game.religion.pactsManager.payDebt();
  }
}
