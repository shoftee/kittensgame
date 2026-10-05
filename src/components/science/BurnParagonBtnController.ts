import { ButtonController } from "../ButtonController";

export class BurnParagonBtnController extends ButtonController {
  getName(_model: ButtonModel): string {
    return $I("prestige.btn.burnParagon.label");
  }

  getDescription(_model: ButtonModel): string {
    return $I("prestige.btn.burnParagon.desc");
  }

  clickHandler(_model: ButtonModel, _event?: Event): void {
    this.game.discardParagon();
  }

  updateVisible(model: ButtonModel): void {
    model.visible = this.game.resPool.get("paragon").value > 0;
  }

  getLinks(
    model: ButtonModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}
