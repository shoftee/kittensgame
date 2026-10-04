export class BuildingNotStackableBtnController<
  O extends ButtonOptions = ButtonOptions,
  M extends BuildingBtnModel<O> = BuildingBtnModel<O>,
>
  extends com.nuclearunicorn.game.ui.BuildingBtnController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  getDescription(model: M): string {
    const meta = model.metadata;
    if (meta.effectDesc && meta.researched) {
      return (
        super.getDescription(model) +
        "<br>" +
        $I("res.effect") +
        ": " +
        meta.effectDesc
      );
    } else {
      return super.getDescription(model);
    }
  }

  getName(model: M): string {
    const meta = model.metadata;
    const label =
      '<div class="label"><span class="label-content">' +
      meta.label +
      "</span></div>";
    if (meta.researched) {
      return label + "<div>" + $I("btn.complete.capital") + "</div>";
    } else {
      return label;
    }
  }

  getPrices(model: M): ResourcePrice[] {
    return $.extend(true, [], model.metadata.prices); // Create a new array to keep original values
  }

  updateEnabled(model: M): void {
    super.updateEnabled(model);
    if (model.metadata.researched) {
      model.enabled = false;
    }
  }

  buyItem(model: M, _event?: Event, _callback?: unknown): BuyItemResult {
    if (this.game.isReadOnly()) {
      return {
        itemBought: false,
        reason: "read-only",
      };
    }
    const isInDevMode = this.game.devMode;
    if (model.metadata.researched && !isInDevMode) {
      return {
        itemBought: false,
        reason: "already-bought",
      };
    }
    if (!this.hasResources(model) && !isInDevMode) {
      return {
        itemBought: false,
        reason: "cannot-afford",
      };
    }
    //Else, we can buy it:
    this.payPrice(model);
    this.onPurchase(model);

    this.game.render();
    return {
      itemBought: true,
      reason: isInDevMode ? "dev-mode" : "paid-for",
    };
  }

  onPurchase(model: M): void {
    const meta = model.metadata;
    meta.researched = true;

    if (meta.handler) {
      meta.handler(this.game, meta);
    }

    if (meta.unlocks) {
      this.game.unlock(meta.unlocks);
    }

    if (meta.upgrades) {
      this.game.upgrade(meta.upgrades);
    }
  }

  fetchModel(options: O): M {
    return super.fetchModel(options);
  }

  fetchExtendedModel(model: M): void {
    super.fetchExtendedModel(model);
  }

  getLinks(model: M): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}
