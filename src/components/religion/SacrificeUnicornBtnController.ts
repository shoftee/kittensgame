export class SacrificeUnicornBtnController
  extends classes.ui.religion.TransformBtnController
{
  constructor(game: GamePage) {
    super(game, {
      gainMultiplier() {
        return this.game.bld.get("ziggurat").on;
      },
      gainedResource: "tears",
      applyAtGain(priceCount) {
        (this.game.stats.getStat("unicornsSacrificed") as Stat).val +=
          priceCount;
      },
      overcapMsgID: "religion.sacrificeBtn.sacrifice.msg.overcap",
      logTextID: "religion.sacrificeBtn.sacrifice.msg",
      logfilterID: "unicornSacrifice",
    });
  }

  getPrices(_model: ButtonModel): ResourcePrice[] {
    return [{ name: "unicorns", val: 2500 }];
  }

  getName(_model: ButtonModel): string {
    return $I("religion.sacrificeBtn.label");
  }

  getDescription(_model: ButtonModel): string {
    return $I("religion.sacrificeBtn.desc");
  }
}

registerClass(
  "classes.ui.religion.SacrificeUnicornBtnController",
  SacrificeUnicornBtnController,
);
