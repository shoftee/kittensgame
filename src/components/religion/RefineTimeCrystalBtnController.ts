export class RefineTimeCrystalBtnController
  extends classes.ui.religion.TransformBtnController
{
  constructor(game: GamePage) {
    super(game, {
      gainMultiplier() {
        return (
          1 +
          this.game.getEffect("relicRefineRatio") *
            (
              this.game.religion.getZU(
                "blackPyramid",
              ) as ZigguratUpgradeMetadata
            ).getEffectiveValue(this.game)
        );
      },
      gainedResource: "relic",
      logTextID: "religion.refineTCsBtn.refine.msg",
      logfilterID: "tcRefine",
    });
  }

  getPrices(_model: ButtonModel): ResourcePrice[] {
    return [{ name: "timeCrystal", val: 25 }];
  }

  getName(_model: ButtonModel): string {
    return $I("religion.refineTCsBtn.label");
  }

  getDescription(_model: ButtonModel): string {
    return $I("religion.refineTCsBtn.desc");
  }

  updateVisible(model: TransformBtnModel): void {
    model.visible = this.hasResources(model);
  }
}
