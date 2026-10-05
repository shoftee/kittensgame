export class SpaceProgramBtnController
  extends com.nuclearunicorn.game.ui.BuildingStackableBtnController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  getMetadata(model: SpaceProgramBtnModel): SpaceUpgradeMetadata {
    if (!model.metaCached) {
      model.metaCached = this.game.space.getProgram(model.options.id);
    }
    return model.metaCached;
  }

  getType(): "spaceMission" {
    return "spaceMission";
  }

  getPrices(model: SpaceProgramBtnModel): ResourcePrice[] {
    const prices = dojo.clone(model.metadata.prices);

    for (let i = 0; i < prices.length; i++) {
      if (prices[i].name == "oil") {
        const reductionRatio = this.game.getLimitedDR(
          this.game.getEffect("oilReductionRatio"),
          0.75,
        );
        prices[i].val *= 1 - reductionRatio;
      }
      if (prices[i].name == "manpower") {
        const reductionRatio = this.game.getLimitedDR(
          this.game.getEffect("catpowerReductionRatio"),
          0.75,
        );
        prices[i].val *= 1 - reductionRatio;
      }
    }

    if (
      this.game.challenges.isActive("blackSky") &&
      model.metadata.name == "orbitalLaunch"
    ) {
      for (let i = 0; i < prices.length; i++) {
        prices[i].val *= prices[i].name == "starchart" ? 0 : 11;
      }
    }

    return prices;
  }

  updateVisible(model: SpaceProgramBtnModel): void {
    const meta = model.metadata;
    if (meta.on && meta.noStackable && this.game.space.hideResearched) {
      model.visible = false;
      return;
    }
    model.visible = meta.unlocked as boolean;
  }

  updateEnabled(model: SpaceProgramBtnModel): void {
    const meta = model.metadata;
    if (meta.val != 0 && meta.on == 0) {
      // This checks for if the mission is "in progress"
      model.enabled = false;
      return;
    }
    super.updateEnabled(model);
  }

  getName(model: SpaceProgramBtnModel): string {
    const meta = model.metadata;

    if (meta.val == 0) {
      return meta.label;
    } else if (meta.on == 0) {
      return $I("space.mission.name.inprogress", [meta.label]);
    } else {
      return $I("space.mission.name.complete", [meta.label]);
    }
  }

  buyItem(model: SpaceProgramBtnModel, event?: Event): BuyItemResult {
    if (model.metadata.val == 0) {
      return super.buyItem(model, event);
    } else {
      return {
        itemBought: false,
        reason: "already-bought",
      };
    }
  }

  build(model: SpaceProgramBtnModel, maxBld: number): number {
    const counter = super.build(model, maxBld);
    model.metadata.on = 0;
    if (model.metadata.name == "rorschachMission") {
      model.metadata.on = 1;
      this.game.msg(
        $I("space.mission.rorschach.complete.log.msg"),
        "important",
      );
    }
    return counter;
  }

  fetchModel(options: SpaceProgramBtnOptions): SpaceProgramBtnModel {
    return super.fetchModel(options);
  }

  fetchExtendedModel(model: SpaceProgramBtnModel): void {
    super.fetchExtendedModel(model);
  }

  getDescription(model: SpaceProgramBtnModel): string {
    return super.getDescription(model);
  }

  getLinks(
    model: SpaceProgramBtnModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}

registerClass(
  "com.nuclearunicorn.game.ui.SpaceProgramBtnController",
  SpaceProgramBtnController,
);
