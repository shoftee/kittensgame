export class TranscendBtnController
  extends com.nuclearunicorn.game.ui.ButtonController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  fetchModel(options: ButtonOptions): ButtonModel {
    return super.fetchModel(options);
  }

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
      if (check && transcendenceLevel >= (upgrade.tier as number)) {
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

  fetchExtendedModel(model: ButtonModel): void {
    super.fetchExtendedModel(model);
  }

  buyItem(model: ButtonModel, event?: Event): BuyItemResult {
    return super.buyItem(model, event);
  }

  getLinks(
    model: ButtonModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}
