import { TransformBtnController } from "./TransformBtnController";

export class SacrificeAlicornsBtnController extends TransformBtnController {
  _gain(): ResourceConversionGain {
    return {
      gainResName: "timeCrystal",
      gainPerBatch: 1 + this.game.getEffect("tcRefineRatio"),
    };
  }

  _log(): ResourceConversionLog {
    return {
      logTextID: "religion.sacrificeAlicornsBtn.sacrifice.msg",
      logfilterID: "alicornSacrifice",
    };
  }

  _transform(model: TransformBtnModel, amt: number): boolean {
    const didWeSacrifice = super._transform(model, amt);
    if (didWeSacrifice) {
      this.game.upgrade({
        zigguratUpgrades: ["skyPalace", "unicornUtopia", "sunspire"],
      });
    }
    return didWeSacrifice;
  }

  getPrices(_model: TransformBtnModel): ResourcePrice[] {
    return [{ name: "alicorn", val: 25 }];
  }

  getName(_model: TransformBtnModel): string {
    return $I("religion.sacrificeAlicornsBtn.label");
  }

  getDescription(_model: TransformBtnModel): string {
    return $I("religion.sacrificeAlicornsBtn.desc");
  }

  protected updateVisible(model: TransformBtnModel): void {
    model.visible =
      this.hasResources(model) ||
      (this.game.resPool.get("alicorn").value > 0 &&
        this.game.resPool.get("timeCrystal").unlocked);
  }
}
