export class CrashBcoinButtonController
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
    result.simplePrices = true;
    result.tooltipNameMobile = true;
    return result;
  }

  getName(_model: ButtonModel): string {
    return $I("trade.bcoin.crash");
  }

  getDescription(_model: ButtonModel): string {
    return $I("trade.bcoin.crash.desc");
  }

  updateEnabled(model: ButtonModel): void {
    super.updateEnabled(model);
    model.enabled &&= this.game.calendar.getCryptoPrice() > 550;
  }

  fetchExtendedModel(model: ButtonModel): void {
    model.prices = this.getPrices();
    super.fetchExtendedModel(model);
  }

  getPrices(): ResourcePrice[] {
    // 0.25 TC/trade × 0.98 trade probability / (5000 UO/trade) × 0.007 UO/tick × 1.75 microwarp bonus × 5 ticks/s × 800 s/year
    let tcPerStandardYear =
      0.002401 * (this.game.space.getBuilding("moonOutpost")?.val ?? 0);
    tcPerStandardYear *=
      1 +
      (this.game.space.getBuilding("spaceElevator")?.val ?? 0) * 0.01 +
      (this.game.space.getBuilding("orbitalArray")?.val ?? 0) * 0.02;
    tcPerStandardYear *= 1 + (this.game.bld.get("factory")?.val ?? 0) * 0.045;
    tcPerStandardYear *=
      1.03 +
      this.game.getEffect("tradeRatio") +
      this.game.prestige.getBurnedParagonRatio() * 0.03;
    tcPerStandardYear *=
      1 + (this.game.diplomacy.get("leviathans").energy as number) * 0.02;

    const ticksPerYear =
      this.game.calendar.ticksPerDay *
      this.game.calendar.daysPerSeason *
      this.game.calendar.seasonsPerYear;
    // (1 × 2.4 [Redmoon] + 1 × 0.9 [Charon] + 8 × 1 [others]) / 10
    const tcPerTick_phase0 = (1.13 * tcPerStandardYear) / ticksPerYear;
    const tcPerTick_phase1 = (2.4 * tcPerStandardYear - 9) / ticksPerYear;

    const heatPerShatter = this.game.challenges.getChallenge("1000Years")
      .researched
      ? 5
      : 10;
    const tcPerSkip =
      1.13 *
      tcPerStandardYear *
      this.game.getEffect("shatterTCGain") *
      (1 + this.game.getEffect("rrRatio"));
    const tcPerShatter = (1 + heatPerShatter / 100) * tcPerSkip - 1;
    const tcPerTick_phase2 =
      tcPerTick_phase0 +
      (tcPerShatter / heatPerShatter) * this.game.getEffect("heatPerTick");

    const tcPerTick = Math.max(
      tcPerTick_phase0,
      tcPerTick_phase1,
      tcPerTick_phase2,
    );
    // 10 ticks/day / (1.2499270834635280e-6 logInc/day), see calendar.js
    const ticksUntilNextNaturalCrash =
      8000466.693057134 * Math.log(1100 / this.game.calendar.getCryptoPrice());
    const tcBasePrice =
      Math.max(256, tcPerTick * ticksUntilNextNaturalCrash) / 8;
    const tcPrice = Math.pow(2, Math.ceil(Math.log(tcBasePrice) * Math.LOG2E));
    return [{ name: "timeCrystal", val: tcPrice }];
  }

  clickHandler(model: ButtonModel, _event?: Event): void {
    const numBcoins = this.game.resPool.get("blackcoin").value;
    let confirmMsg =
      numBcoins > 0
        ? $I("trade.bcoin.crash.confirmation.msg", [
            this.game.getDisplayValueExt(numBcoins),
          ])
        : $I("trade.bcoin.crash.confirmation.msg.alt");
    const tcPrice = model.prices[0].val;
    if (tcPrice >= 0.01 * this.game.resPool.get("timeCrystal").value) {
      confirmMsg += "\n" + $I("trade.bcoin.crash.confirmation.tcCost");
    }
    const crash = () => {
      this.game.calendar.correctCryptoPrice();
    };
    if (this.game.opts.noConfirm) {
      crash();
      return;
    }
    this.game.ui.confirm(
      $I("trade.bcoin.crash.confirmation.title"),
      confirmMsg,
      crash,
    );
  }

  fetchModel(options: ButtonOptions): ButtonModel {
    return super.fetchModel(options);
  }

  buyItem(model: ButtonModel, event?: Event): BuyItemResult {
    return super.buyItem(model, event);
  }
}
