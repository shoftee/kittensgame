import { BuildingStackableBtnController } from "../BuildingStackableBtnController";

export class VoidSpaceBtnController extends BuildingStackableBtnController<
  VoidSpaceBtnModel,
  VoidSpaceUpgradeMetadata
> {
  getMetadata(model: VoidSpaceBtnModel): VoidSpaceUpgradeMetadata {
    if (!model.metaCached) {
      model.metaCached = this.game.time.getVSU(model.options.id);
    }
    return model.metaCached;
  }

  getType(): "voidSpace" {
    return "voidSpace";
  }

  getMetaChangedEvent(): string {
    return "time/voidSpaceUpgradeChanged";
  }

  getName(model: VoidSpaceBtnModel): React.ReactNode {
    const meta = model.metadata;
    if (meta.name == "cryochambers" && meta.on != meta.val) {
      return `${meta.label} (${meta.on as number}/${meta.val as number})`;
    } else {
      return super.getName(model);
    }
  }

  getPrices(model: VoidSpaceBtnModel): ResourcePrice[] {
    const prices = super.getPrices(model);
    if (model.metadata.name == "cryochambers") {
      for (let i = 0; i < prices.length; i++) {
        if (prices[i].name == "karma") {
          prices[i].val -=
            prices[i].val *
            this.game.getLimitedDR(
              0.01 * this.game.prestige.getBurnedParagonRatio(),
              1,
            );
        }
      }
    }
    return prices;
  }

  build(model: VoidSpaceBtnModel, opts: number): number {
    const counter = super.build(model, opts);
    if (!counter) {
      return 0; // Skip undo if nothing was built
    }
    const undo = this.game.registerUndoChange();
    undo.addEvent(
      this.game.time.id,
      {
        action: "buildVSU",
        metaId: model.metadata.name,
        val: counter,
      },
      $I("ui.undo.bld.build", [counter, model.metadata.label]),
    );
    return counter;
  }
}

registerClass("classes.ui.time.VoidSpaceBtnController", VoidSpaceBtnController);
