import { BuildingStackableBtnController } from "../BuildingStackableBtnController";

export class VoidSpaceBtnController extends BuildingStackableBtnController<
  VoidSpaceBtnModel,
  VoidSpaceUpgradeMetadata
> {
  protected getRecipeKey(model: VoidSpaceBtnModel): FulfillmentKey {
    return `vsu:${model.metadata.name}`;
  }

  getMetadata(model: VoidSpaceBtnModel): VoidSpaceUpgradeMetadata {
    return this.game.time.getVSU(model.options.id);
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

  protected undoSystemId(): string {
    return this.game.time.id;
  }

  protected undoBuildAction(): string {
    return "buildVSU";
  }
}

registerClass("classes.ui.time.VoidSpaceBtnController", VoidSpaceBtnController);
