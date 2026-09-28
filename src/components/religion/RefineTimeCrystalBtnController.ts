import { TransformBtnController } from "./TransformBtnController";

export class RefineTimeCrystalBtnController extends TransformBtnController {
  _gain(): ResourceConversionGain {
    return {
      gainResName: "relic",
      gainPerBatch:
        1 +
        this.game.getEffect("relicRefineRatio") *
          (
            this.game.religion.getZU("blackPyramid") as ZigguratUpgradeMetadata
          ).getEffectiveValue(this.game),
    };
  }

  _log(): ResourceConversionLog {
    return {
      logTextID: "religion.refineTCsBtn.refine.msg",
      logfilterID: "tcRefine",
    };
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
