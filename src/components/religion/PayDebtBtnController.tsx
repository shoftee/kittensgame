import * as React from "react";

import { ButtonController } from "../ButtonController";
import WButtonLabel from "../WButtonLabel";

export class PayDebtBtnController extends ButtonController {
  defaults(): ButtonModel {
    const result = super.defaults();

    result.tooltipName = true;
    result.hasResourceHover = true;
    result.simplePrices = false;
    return result;
  }

  getName(_model: ButtonModel): React.ReactNode {
    return <WButtonLabel text={$I("religion.pact.payDebt.label")} />;
  }

  getDescription(_model: ButtonModel): string {
    return $I("religion.pact.payDebt.desc");
  }

  getPrices(_model: ButtonModel): ResourcePrice[] {
    return [
      {
        name: "necrocorn",
        val: this.game.religion.pactsManager.getDebtPaymentPrice(),
      },
    ];
  }

  updateEnabled(model: ButtonModel): void {
    super.updateEnabled(model);
    model.enabled =
      model.enabled && this.game.religion.pactsManager.canPayDebt();
  }

  updateVisible(model: ButtonModel): void {
    model.visible =
      this.game.religion.pactsManager.canPayDebt() || this.game.devMode;
  }

  payPrice(_model: ButtonModel): void {
    this.game.religion.pactsManager.payDebt();
  }
}
