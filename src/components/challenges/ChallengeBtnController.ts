export class ChallengeBtnController
  extends com.nuclearunicorn.game.ui.BuildingBtnController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  initModel(options: ChallengeBtnOptions): ChallengeBtnModel {
    const model = super.initModel(options);
    // When the player holds the SHIFT key, it'll multiply
    // Challenge effects by number of times completed.
    model.multiplyEffects = true;
    return model;
  }

  getMetadata(model: ChallengeBtnModel): Challenge {
    if (!model.metaCached) {
      model.metaCached = this.game.challenges.getChallenge(model.options.id);
    }
    return model.metaCached;
  }

  getDescription(model: ChallengeBtnModel): string {
    if (model.metadata.name == "ironWill") {
      // Show the "your game will be reset" bit for Iron Will only
      const msgChronosphere =
        (this.game.bld.get("chronosphere")?.val ?? 0) > 0
          ? $I("challendge.btn.chronosphere.with.ironWill.desc")
          : "";
      return (
        super.getDescription(model) +
        $I("challendge.btn.desc", [model.metadata.effectDesc, msgChronosphere])
      );
    }
    return (
      super.getDescription(model) +
      $I("challendge.btn.desc.new", [model.metadata.effectDesc])
    );
  }

  getName(model: ChallengeBtnModel): string {
    const meta = model.metadata;
    let name = meta.label;

    const label =
      '<div class="label"><span class="label-content">' +
      meta.label +
      "</span></div>";

    if (meta.active) {
      name = $I("challendge.btn.name.current", [label]);
    } else if (meta.researched) {
      name = $I("challendge.btn.name.complete", [label]);
    }
    if (meta.pending) {
      name += "<div>(" + $I("challendge.pending") + ")</div>";
    }
    if (meta.on) {
      name += "<div>(" + meta.on + ")</div>";
    }
    return name;
  }

  getPrices(_model: ChallengeBtnModel): ResourcePrice[] {
    return [];
  }

  buyItem(model: ChallengeBtnModel, _event?: Event): BuyItemResult {
    this.togglePending(model);
    return {
      itemBought: true,
      // It costs no resources to gather catnip, so we can't fail to buy it
      reason: "item-is-free",
    };
  }

  togglePending(model: ChallengeBtnModel): void {
    if (model.metadata.name == "ironWill") {
      this.game.challenges.applyPending(true /*isIronWillPending*/);
      return;
    }
    model.metadata.pending = !model.metadata.pending;
  }

  updateVisible(model: ChallengeBtnModel): void {
    model.visible = model.metadata.unlocked as boolean;
  }

  updateEnabled(model: ChallengeBtnModel): void {
    model.enabled = true;
  }

  fetchModel(options: ChallengeBtnOptions): ChallengeBtnModel {
    return super.fetchModel(options);
  }

  fetchExtendedModel(model: ButtonModel): void {
    super.fetchExtendedModel(model);
  }

  getLinks(
    model: ButtonModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}

interface ChallengeBtnModel extends BuildingBtnModel {
  options: ChallengeBtnOptions;
  metaCached?: Challenge;
  metadata: Challenge;
}
