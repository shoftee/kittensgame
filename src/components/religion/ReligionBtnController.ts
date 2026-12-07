import { BuildingStackableBtnController } from "../BuildingStackableBtnController";

export class ReligionBtnController extends BuildingStackableBtnController<
  ReligionBtnModel,
  ReligionUpgradeMetadata
> {
  protected getRecipeKey(model: ReligionBtnModel): FulfillmentKey {
    return `ru:${model.metadata.name}`;
  }

  getType(): "religion" {
    return "religion";
  }

  getMetaChangedEvent(): string {
    return "religion/religionUpgradeChanged";
  }

  getMetadata(model: ReligionBtnModel): ReligionUpgradeMetadata {
    return this.game.religion.getRU(model.options.id);
  }

  hasSellLink(model: ReligionBtnModel): boolean {
    return (
      !this.game.opts.hideSell &&
      !model.metadata.noStackable &&
      Number(model.metadata.val) > 1
    );
  }

  getPrices(model: ReligionBtnModel): ResourcePrice[] {
    const defaultPrices = super.getPrices(model);
    for (let i = 0; i < defaultPrices.length; i++) {
      if (defaultPrices[i].name == "faith" || defaultPrices[i].name == "gold") {
        defaultPrices[i].val =
          defaultPrices[i].val *
          (1 + this.game.getEffect("religionUpgradesDiscount"));
      }
    }
    return this.game.village.getEffectLeader("wise", defaultPrices);
  }

  protected updateVisible(model: ReligionBtnModel): void {
    model.visible =
      Number(model.metadata.on) > 0 ||
      this.game.religion.faith >= model.metadata.faith;
  }

  protected undoSystemId(): string {
    return this.game.religion.id;
  }

  protected undoBuildAction(): string {
    return "buildRU";
  }

  protected undoSellAction(): string {
    return "sellRU";
  }
}
