export class SendExplorersButtonController
  extends com.nuclearunicorn.game.ui.ButtonController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  defaults(): ButtonModel {
    const result = super.defaults();
    result.hasResourceHover = true;
    result.simplePrices = false;
    return result;
  }

  getName(_model: ButtonModel): string {
    return $I("trade.send.explorers");
  }

  getDescription(_model: ButtonModel): string {
    return $I("trade.send.explorers.desc");
  }

  getPrices(_model: ButtonModel): ResourcePrice[] {
    return [{ name: "manpower", val: 1000 }];
  }

  clickHandler(_model: ButtonModel, _event?: Event): void {
    const dip = this.game.diplomacy;
    const race = dip.unlockRandomRace();

    if (race) {
      this.game.msg($I("trade.new.civ"), "notice");
    } else {
      let hint = "";
      if (!dip.get("nagas").unlocked) {
        hint = $I("trade.new.hint.nagas");
      } else if (!dip.get("zebras").unlocked) {
        hint = $I("trade.new.hint.zebras");
      } else if (!dip.get("spiders").unlocked) {
        hint = $I("trade.new.hint.spiders");
      } else if (!dip.get("dragons").unlocked) {
        hint = $I("trade.new.hint.dragons");
      } else {
        hint = $I("trade.new.hint.end"); //AHAHA NO
      }

      this.game.msg($I("trade.new.failure", [hint]));
      this.game.resPool.addResEvent("manpower", 950);
    }
    this.game.render();
  }

  fetchModel(options: ButtonOptions): ButtonModel {
    return super.fetchModel(options);
  }

  fetchExtendedModel(model: ButtonModel): void {
    super.fetchExtendedModel(model);
  }

  getLinks(
    model: ButtonModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }

  buyItem(model: ButtonModel, event?: Event): BuyItemResult {
    return super.buyItem(model, event);
  }
}
