import { ReligionBtnController } from "./ReligionBtnController";

export class OrderOfTheSunBtnController extends ReligionBtnController {
  // Returns true when the OOTS upgrade is purchased and Transcendence is not.
  // Once Transcendence is purchased, the button becomes stackable.
  private isComplete(model: ReligionBtnModel): boolean {
    return Boolean(model.metadata.on) && Boolean(model.metadata.noStackable);
  }

  getPrices(model: ReligionBtnModel): ResourcePrice[] {
    const paidLevel = this.isComplete(model)
      ? { ...model, metadata: { ...model.metadata, val: 0 } }
      : model;
    return super.getPrices(paidLevel);
  }

  protected updateEnabled(model: ReligionBtnModel): void {
    super.updateEnabled(model);
    if (this.isComplete(model)) {
      model.resourceIsLimited = false;
    }
  }
}

registerClass(
  "com.nuclearunicorn.game.ui.OrderOfTheSunBtnController",
  OrderOfTheSunBtnController,
);
