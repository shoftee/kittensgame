import { ButtonController } from "../ButtonController";
import { ButtonTooltipController } from "../../tooltips/ButtonTooltipController";

export class AutoPinnedButtonController extends ButtonController<
  ButtonOptions,
  AutoPinnedBtnModel
> {
  protected createTooltipController(): ButtonTooltipController {
    return new ButtonTooltipController({ simplePrices: false });
  }

  defaults(): AutoPinnedBtnModel {
    const result = super.defaults();
    result.hasResourceHover = false;
    return result;
  }

  getName(_model: ButtonModel): string {
    const isAutoPinned = this.game.diplomacy.get("leviathans").autoPinned;
    return isAutoPinned
      ? $I("trade.autopinned.labelOn")
      : $I("trade.autopinned.labelOff");
  }

  getDescription(_model: ButtonModel): string {
    return $I("trade.autopinned.desc");
  }

  clickHandler(_model: ButtonModel, _event: Event): void {
    const race = this.game.diplomacy.get("leviathans");
    race.autoPinned = !race.autoPinned;
  }

  fetchModel(options: ButtonOptions): AutoPinnedBtnModel {
    const model = super.fetchModel(options);
    model.pinLink = this._newLink();
    return model;
  }

  getLinks(model: AutoPinnedBtnModel): ButtonSegmentModel[] {
    return [model.pinLink];
  }

  _newLink(): ButtonSegmentModel {
    const race = this.game.diplomacy.get("leviathans");
    return {
      title: race.pinned ? "[v]" : "[ ]",
      tooltip: race.pinned
        ? $I("trade.embassy.pinned")
        : $I("trade.embassy.unpinned"),
      handler: function () {
        race.pinned = !race.pinned;
      },
    };
  }

  hasSellLink(_model: ButtonModel): boolean {
    return false;
  }

  protected updateVisible(model: ButtonModel): void {
    model.visible = true;
  }
}
