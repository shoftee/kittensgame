export class SacrificeAlicornsBtnController
  extends classes.ui.religion.TransformBtnController
{
  constructor(game: GamePage) {
    super(game, {
      gainMultiplier() {
        return 1 + this.game.getEffect("tcRefineRatio");
      },
      gainedResource: "timeCrystal",
      applyAtGain() {
        this.game.upgrade({
          zigguratUpgrades: ["skyPalace", "unicornUtopia", "sunspire"],
        });
      },
      logTextID: "religion.sacrificeAlicornsBtn.sacrifice.msg",
      logfilterID: "alicornSacrifice",
    });
  }

  getPrices(_model: ButtonModel): ResourcePrice[] {
    return [{ name: "alicorn", val: 25 }];
  }

  getName(_model: ButtonModel): string {
    return $I("religion.sacrificeAlicornsBtn.label");
  }

  getDescription(_model: ButtonModel): string {
    return $I("religion.sacrificeAlicornsBtn.desc");
  }

  updateVisible(model: TransformBtnModel): void {
    model.visible =
      this.hasResources(model) ||
      (this.game.resPool.get("alicorn").value > 0 &&
        this.game.resPool.get("timeCrystal").unlocked);
  }
}
