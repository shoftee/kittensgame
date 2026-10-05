import { ButtonController } from "../ButtonController";

export class TranscendBtnController extends ButtonController {
  getName(_model: ButtonModel): string {
    return (
      $I("religion.transcendBtn.label") +
      (this.game.religion.transcendenceTier > 0
        ? " [" + this.game.religion.transcendenceTier + "]"
        : "")
    );
  }

  getDescription(_model: ButtonModel): string {
    return $I("religion.transcendBtn.desc");
  }

  clickHandler(_model: ButtonModel, _event: Event): void {
    this.game.religion.transcend();
    const transcendenceLevel = this.game.religion.transcendenceTier;
    for (const upgrade of this.game.religion.transcendenceUpgrades) {
      const check = !upgrade.evaluateLocks || upgrade.evaluateLocks(this.game);
      if (check && transcendenceLevel >= upgrade.tier) {
        upgrade.unlocked = true;
      }
    }
  }

  updateEnabled(model: ButtonModel): void {
    model.enabled = this.game.religion._getTranscendNextPrice() < Infinity;
    model.highlightUnavailable = this.game.opts.highlightUnavailable as boolean;
    model.resourceIsLimited = model.highlightUnavailable && !model.enabled;
  }

  updateVisible(model: ButtonModel): void {
    model.visible = Boolean(this.game.religion.getRU("transcendence")?.on);
  }

  getLinks(
    model: ButtonModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}
