export abstract class TransformBtnController
  extends com.nuclearunicorn.game.ui.ButtonController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  /** What one batch gains; subclasses override. */
  abstract _gain(): ResourceConversionGain;
  /** The messages this conversion reports itself with; subclasses override. */
  abstract _log(): ResourceConversionLog;

  defaults(): TransformBtnModel {
    const result = super.defaults();
    result.hasResourceHover = true;
    result.simplePrices = false;
    return result;
  }

  fetchExtendedModel(model: TransformBtnModel): void {
    super.fetchExtendedModel(model);
  }

  getDescription(model: TransformBtnModel): string {
    return super.getDescription(model);
  }

  hasResources(model: TransformBtnModel, prices?: ResourcePrice[]): boolean {
    return super.hasResources(model, prices);
  }

  fetchModel(options: ButtonOptions): TransformBtnModel {
    const model = super.fetchModel(options);
    model.fifthLink = this._newLink(model, 5);
    model.halfLink = this._newLink(model, 2);
    model.allLink = this._newLink(model, 1);
    return model;
  }

  getLinks(model: TransformBtnModel): Array<ButtonSegmentModel> {
    return [model.allLink, model.halfLink, model.fifthLink];
  }

  _newLink(model: TransformBtnModel, divider: number): ButtonSegmentModel {
    const transformations = Math.floor(this.getCanAfford(model) / divider);
    const self = this;
    return {
      visible: this.game.opts.showNonApplicableButtons || transformations > 1,
      title:
        divider == 1
          ? $I("religion.sacrificeBtn.all")
          : this.game.opts.usePercentageConsumptionValues
            ? 100 / divider + "%"
            : "x" +
              this.game.getDisplayValueExt(transformations, false, false, 0),
      tooltip:
        divider == 1 || this.game.opts.usePercentageConsumptionValues
          ? "x" + this.game.getDisplayValueExt(transformations, false, false, 0)
          : 100 / divider + "%",
      handler: function (event, callback) {
        self.transform(model, divider, event, callback);
      },
    };
  }

  buyItem(model: TransformBtnModel, event?: Event): BuyItemResult {
    if (!this.hasResources(model)) {
      return {
        itemBought: false,
        reason: "cannot-afford",
      };
    }
    if (!model.enabled) {
      // As far as I can tell, this shouldn't ever happen because being
      // unable to afford it is the only reason for it to be disabled.
      return {
        itemBought: false,
        reason: "not-enabled",
      };
    }
    const modifiers = event as MouseEvent | undefined;
    const batchSize: number = modifiers?.shiftKey
      ? 10000
      : modifiers?.ctrlKey || modifiers?.metaKey
        ? (this.game.opts.batchSize as number)
        : 1;
    const didWeSucceed = this._transform(model, batchSize);
    if (didWeSucceed) {
      return {
        itemBought: true,
        reason: "paid-for",
      };
    } else {
      // _transform(model, amt) returns false if we can't afford it
      return {
        itemBought: false,
        reason: "cannot-afford",
      };
    }
  }

  /**
   * Calculates the max number of transformations the player can afford to do.
   * If the resource has a storage cap (such as during a Unicorn Tears Challenge),
   * it won't give the option to go farther than 1 transformation above that cap.
   * @param model	object	The model object which specifies the price we're working with
   * @return A nonnegative integer
   */
  getCanAfford(model: TransformBtnModel): number {
    return this.game.religion._getCanAfford(this._cost(model));
  }

  /**
   * Performs one or more transformations of one resource to another, as specified in the model, controllerOpts, etc.
   * The number of batches of resource that are transformed depends on how many we can afford right now.
   * @param model	The model object which this controller controls.
   * @param divider	number > 0	Determines what fraction of available transformations to perform.
   * 1 = ALL, 2 = one-half of the max we can afford, 5 = one-fifth of the max we can afford, etc.
   * @param event	object (optional)	Contains information about the event (i.e. user input)
   * @param callback	function (optional)	This is how we communicate the results to the calling code.
   * If specified, will be called with the results of what happened.  If not specified, the results are not communicated.
   */
  transform(
    model: TransformBtnModel,
    divider: number,
    event?: Event,
    callback?: TransformCallback,
  ): void {
    this.transformFixed(
      model,
      Math.floor(this.getCanAfford(model) / divider),
      event,
      callback,
    );
  }

  /**
   * Performs one or more transformations of one resource to another, as specified in the model, controllerOpts, etc.
   * Unlike the regular transform function, in this one we specify exactly how many batches we want to transform.
   * @param model	The model object which this controller controls.
   * @param amt	number	How many batches to transform.  If less than 1, nothing happens.
   * Somewhat non-intuitively, the reason (if amt<1) is reported as "cannot-afford".
   * @param event	object (optional)	Contains information about the event (i.e. user input)
   * @param callback	function (optional)	This is how we communicate the results to the calling code.
   * If specified, will be called with the results of what happened.  If not specified, the results are not communicated.
   */
  transformFixed(
    model: TransformBtnModel,
    amt: number,
    _event?: Event,
    callback?: TransformCallback,
  ): void {
    if (amt < 1) {
      if (callback) {
        callback({ itemBought: false, reason: "cannot-afford" });
      }
      return;
    }
    const didWeSucceed = this._transform(model, amt);
    if (callback) {
      if (didWeSucceed) {
        callback({ itemBought: true, reason: "paid-for" });
      } else {
        callback({ itemBought: false, reason: "cannot-afford" });
      }
    }
  }

  // This function actually performs the transformation, along with handling all side effects.
  // Returns true if we succeed (& the game-state is affected), false otherwise (& no side effects happen)
  _transform(model: TransformBtnModel, amt: number): boolean {
    return this.game.religion._convert(this._cost(model), amt, this._log());
  }

  _cost(model: TransformBtnModel): ResourceConversionCost {
    const gain = this._gain();
    return {
      spendResName: model.prices[0].name,
      spendResVal: model.prices[0].val,
      gainResName: gain.gainResName,
      gainPerBatch: gain.gainPerBatch,
    };
  }
}
