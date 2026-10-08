import { ButtonController } from "../ButtonController";

export class PayDebtBtnController extends ButtonController {
  defaults(): ButtonModel {
    const result = super.defaults();

    result.tooltipName = true;
    result.hasResourceHover = true;
    result.simplePrices = false;
    return result;
  }

  getName(_model: ButtonModel): string {
    return (
      '<div class="label"><span class="label-content">' +
      $I("religion.pact.payDebt.label") +
      "</span></div>"
    );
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
