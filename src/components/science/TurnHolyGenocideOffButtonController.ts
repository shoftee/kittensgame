import { ButtonController } from "../ButtonController";

export class TurnHolyGenocideOffButtonController extends ButtonController {
  getName(_model: ButtonModel): string {
    return $I("prestige.btn.turnHGOff.label");
  }

  getDescription(_model: ButtonModel): string {
    return $I("prestige.btn.turnHGOff.desc");
  }

  clickHandler(_model: ButtonModel, _event?: Event): void {
    this.game.religion.turnHGOff();
  }

  updateVisible(model: ButtonModel): void {
    model.visible =
      this.game.religion.activeHolyGenocide > 0 ||
      Number(this.game.religion.getTU("holyGenocide")?.on) > 0;
  }

  getLinks(
    model: ButtonModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}
