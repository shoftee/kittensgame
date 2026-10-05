import { ButtonController } from "../ButtonController";

export class PraiseBtnController extends ButtonController {
  getName(_model: ButtonModel): string {
    if (this.game.religion.faithRatio > 0) {
      const progressDisplayed = this.game.getDisplayValueExt(
        this.game.religion.getApocryphaBonus() * 100,
        true,
        false,
        3,
      );
      return (
        '<div class="label"><span class="label-content">' +
        $I("religion.praiseBtn.label") +
        '</span></div><div class="progress">[' +
        progressDisplayed +
        "%]</div>"
      );
    } else {
      return $I("religion.praiseBtn.label");
    }
  }

  getDescription(_model: ButtonModel): string {
    return $I("religion.praiseBtn.desc");
  }

  clickHandler(_model: ButtonModel, _event: Event): void {
    this.game.religion.praise();
  }

  getLinks(
    model: ButtonModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}
