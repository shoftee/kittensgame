import { TransformBtnController } from "./TransformBtnController";

export class SacrificeUnicornBtnController extends TransformBtnController {
  _gain(): ResourceConversionGain {
    return {
      gainResName: "tears",
      gainPerBatch: this.game.bld.get("ziggurat")?.on ?? 0,
    };
  }

  _log(): ResourceConversionLog {
    return {
      overcapMsgID: "religion.sacrificeBtn.sacrifice.msg.overcap",
      logTextID: "religion.sacrificeBtn.sacrifice.msg",
      logfilterID: "unicornSacrifice",
    };
  }

  _transform(model: TransformBtnModel, amt: number): boolean {
    const didWeSacrifice = super._transform(model, amt);
    if (didWeSacrifice) {
      (this.game.stats.getStat("unicornsSacrificed") as Stat).val +=
        model.prices[0].val * amt;
    }
    return didWeSacrifice;
  }

  getPrices(_model: TransformBtnModel): ResourcePrice[] {
    return [{ name: "unicorns", val: 2500 }];
  }

  getName(_model: TransformBtnModel): string {
    return $I("religion.sacrificeBtn.label");
  }

  getDescription(_model: TransformBtnModel): string {
    return $I("religion.sacrificeBtn.desc");
  }
}
