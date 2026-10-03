type ShatterPrices = { void: number; timeCrystal: number };

export class ShatterTCBtnController
  extends com.nuclearunicorn.game.ui.ButtonController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  fetchExtendedModel(model: ShatterTCBtnModel): void {
    super.fetchExtendedModel(model);
  }

  defaults(): BuildingBtnModel {
    const result = super.defaults();
    result.hasResourceHover = true;
    return result;
  }

  fetchModel(options: ButtonOptions): ShatterTCBtnModel {
    const model = super.fetchModel(options) as ShatterTCBtnModel;
    model.nextCycleLink = this._newLink(
      model,
      this.game.calendar.yearsPerCycle,
    );
    model.previousCycleLink = this._newLink(
      model,
      this.game.calendar.yearsPerCycle * (this.game.calendar.cyclesPerEra - 1),
    );
    model.tenErasLink = this._newLink(
      model,
      10 * this.game.calendar.yearsPerCycle * this.game.calendar.cyclesPerEra,
    );
    const shatterYearBoost = this.game.getEffect("shatterYearBoost");
    if (shatterYearBoost) {
      model.customLink = this._newLink(model, shatterYearBoost); //Creates additional custom shatter link based on the effect
    }
    return model;
  }

  getLinks(
    model: ShatterTCBtnModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    const links = [
      model.tenErasLink,
      model.previousCycleLink,
      model.nextCycleLink,
    ];
    if (model.customLink) {
      links.push(model.customLink);
    }
    return links;
  }

  private _newLink(
    model: ShatterTCBtnModel,
    shatteredQuantity: number,
  ): ButtonSegmentModel {
    const self = this;

    // Always true if showNonApplicableButtons is true
    let isVisible = true;

    if (!this.game.opts.showNonApplicableButtons) {
      const prices = this.getPricesMultiple(model, shatteredQuantity);
      isVisible =
        prices.timeCrystal <= this.game.resPool.get("timeCrystal").value &&
        prices.void <= this.game.resPool.get("void").value;
    }
    return {
      visible: isVisible,
      title: "x" + self.game.getDisplayValueExt(shatteredQuantity),
      handler: function (_event) {
        self.doShatterAmt(model, shatteredQuantity);
      },
    };
  }

  getName(_model: ButtonModel): string {
    let name = $I("time.shatter.tc");
    if (this.game.time.heat > this.game.getEffect("heatMax")) {
      name += $I("common.warning");
    }
    return name;
  }

  getDescription(_model: ButtonModel): string {
    return $I("time.shatter.tc.desc");
  }

  /**
   * @return A prices object, which is an array of objects that each have "name" & "val" properties.
   */
  getPrices(model: ShatterTCBtnModel): ResourcePrice[] {
    // Calculate the price using the same algorithm so the code is easier to maintain:
    const price = this.getPricesMultiple(model, 1);

    // getPricesMultiple returns an object in a different format than we want
    // So we just need to convert it to the format we DO want
    const retVal: ResourcePrice[] = [];
    const keyed = price as Record<string, number>;
    for (const key in keyed) {
      if (keyed[key]) {
        retVal.push({ name: key as ResourceName, val: keyed[key] });
      }
    }
    return retVal;
  }

  /**
   * Updated function that doesn't lag for high values of amt.
   * @return An object with 2 keys: void & timeCrystal, which contain the prices of shattering amt times.
   */
  getPricesMultiple(_model: ShatterTCBtnModel, amt: number): ShatterPrices {
    const pricesTotal = {
      void: 0,
      timeCrystal: 0,
    };
    const prices = [{ name: "timeCrystal", val: 1 }];
    if (this.game.getEffect("shatterVoidCost")) {
      const shatterVoidCost = this.game.getEffect("shatterVoidCost");
      prices.push({
        name: "void",
        val: shatterVoidCost,
      });
    }

    // Number of units of heat we can have before penalties start being applied:
    const heatMax = this.game.getEffect("heatMax");
    // Number of units of heat generated for each shatter performed:
    const heatPerShatter = this.game.challenges.getChallenge("1000Years")
      .researched
      ? 5
      : 10;
    // Number of units of heat we had before we started calculating the prices:
    const heatCurrent = this.game.time.heat;
    // Each unit of heat above heatMax increases the cost by this ratio:
    const penaltyPerHeat = 0.01; //1% per excessive heat unit

    // How many shatters we can do before heat starts affecting them:
    // Not guaranteed to be an integer or even positive
    const shattersBeforeHeat = Math.max(
      0,
      Math.min(Math.ceil((heatMax - heatCurrent) / heatPerShatter), amt),
    );
    // How many shatters we do where each one generates heat which increases the price of the next:
    const shattersAfterHeat = amt - shattersBeforeHeat;

    // How many years we are into the Dark Future penalty:
    const darkYears = this.game.calendar.darkFutureYears(true);
    // Each year into the penalty region increases the cost by this ratio:
    const penaltyPerDarkYear = 0.00001; //1% for every 1000 years

    // How many shatters we can do before the Dark Future penalty starts affecting them:
    // (Remember that we can build Time Impedances to delay the onset of this penalty.)
    let shattersBeforeDF = -darkYears; //Should already be an integer!
    shattersBeforeDF = Math.max(0, Math.min(shattersBeforeDF, amt)); //Clamp
    // How many shatters we do where each shatter takes us deeper into the Dark Future penalty:
    const shattersAfterDF = amt - shattersBeforeDF;

    // There's a thing called discrete integrals which are EXACTLY what I want in this situation.
    // Imagine integrating Ax^2 + Bx + C, except you don't want a smooth integral, you just want the area under a "staircase" looking thing.
    // To simplify things a little bit, we're taking the definite integral from 0 to T, where T is a positive integer.
    // The result turns out to be A*T*(T-1)*(2*T-1)/6 + B*T*(T-1)/2 + C*T.

    // I'm going to break this into 4 segments:
    // Constant-cost
    // Linear cost (heat penalty only)
    // Linear cost (Dark Future penalty only)
    // Quadratic cost (both penalties)

    const shattersConstant = Math.min(shattersBeforeDF, shattersBeforeHeat);
    const shattersLinearHeatOnly = Math.max(
      0,
      shattersBeforeDF - shattersConstant,
    );
    const shattersLinearDFOnly = Math.max(
      0,
      shattersBeforeHeat - shattersConstant,
    );
    const shattersQuadratic = Math.min(shattersAfterDF, shattersAfterHeat);

    //console.log("Shatters before/after heat = " + shattersBeforeHeat + "/" + shattersAfterHeat + ", DF = " + shattersBeforeDF + "/" + shattersAfterDF);
    //console.log("Shatters per category: constant = " + shattersConstant + ", heat only = " + shattersLinearHeatOnly + ", DF only = " + shattersLinearDFOnly + ", quadratic = " + shattersQuadratic);

    // Alright, now time to evaluate these 4 segments.
    // All of these are stored as temp variables so you can use console.log to query them.
    const resultConstant = 1 * shattersConstant;

    // How much 1 shatter causes the cost to increase by
    const slopeHeat = penaltyPerHeat * heatPerShatter;
    // Cost of the first one that falls in this linear category
    const yInterceptHeat =
      1 +
      (heatCurrent + heatPerShatter * shattersBeforeHeat - heatMax) *
        penaltyPerHeat;
    const resultLinearHeatOnly =
      (slopeHeat * shattersLinearHeatOnly * (shattersLinearHeatOnly - 1)) / 2 +
      yInterceptHeat * shattersLinearHeatOnly;

    // How much 1 shatter causes the cost to increase by
    const slopeDF = penaltyPerDarkYear * 1;
    // Cost of the first one that falls in this linear category
    const yInterceptDF =
      1 + (darkYears + 1 * shattersBeforeDF) * penaltyPerDarkYear;
    const resultLinearDFOnly =
      (slopeDF * shattersLinearDFOnly * (shattersLinearDFOnly - 1)) / 2 +
      yInterceptDF * shattersLinearDFOnly;

    // Now for the quadratic part, the y-intercepts need to be updated
    const yInterceptHeatQuadratic =
      1 +
      (heatCurrent + heatPerShatter * (amt - shattersQuadratic) - heatMax) *
        penaltyPerHeat;
    const yInterceptDFQuadratic =
      1 + (darkYears + 1 * (amt - shattersQuadratic)) * penaltyPerDarkYear;
    const coefficientA = slopeHeat * slopeDF;
    const coefficientB =
      slopeHeat * yInterceptDFQuadratic + slopeDF * yInterceptHeatQuadratic;
    const coefficientC = yInterceptHeatQuadratic * yInterceptDFQuadratic;
    // T*(T-1) is a term that occurs twice, so cache it here
    const shattersQuadraticS = shattersQuadratic * (shattersQuadratic - 1);
    const resultQuadratic =
      (coefficientA * shattersQuadraticS * (2 * shattersQuadratic - 1)) / 6 +
      (coefficientB * shattersQuadraticS) / 2 +
      coefficientC * shattersQuadratic;

    const resultTotal =
      resultConstant +
      resultLinearHeatOnly +
      resultLinearDFOnly +
      resultQuadratic;

    //console.log("Integral results: constant = " + resultConstant + ", heat only = " + resultLinearHeatOnly + ", DF only = " + resultLinearDFOnly + ", quadratic = " + resultQuadratic);

    // After all that math we did above, we take the base price
    // times the area of our discrete integral:
    const total = pricesTotal as Record<string, number>;
    for (const i in prices) {
      const price = prices[i];
      total[price.name] = price.val * resultTotal;
      // Previously, void costs didn't increase in Dark Future.
      // I changed it so now both void & TC costs are affected by Dark Future,
      // but I think it's fine because shattering only costs void in a 1000
      // Years Challenge, so you complete the 1000 Years Challenge long before
      // reaching any Dark Future penalties.
    }
    // Apply effects to specific resources:
    // LDR for the effect "shatterCostReduction" is specified in challenges.js
    pricesTotal.timeCrystal *=
      1 +
      this.game.getEffect("shatterCostReduction") +
      this.game.getEffect("shatterCostIncreaseChallenge");
    pricesTotal.void = Math.round(pricesTotal.void * 1000) / 1000;
    return pricesTotal;
  }

  buyItem(model: ShatterTCBtnModel, _event?: Event): BuyItemResult {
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
    const price = this.getPrices(model);
    for (const i in price) {
      this.game.resPool.addResEvent(price[i].name, -price[i].val);
    }
    this.doShatter(model, 1);
    return {
      itemBought: true,
      reason: "paid-for",
    };
  }

  doShatterAmt(model: ShatterTCBtnModel, amt: number): void {
    if (!model.enabled) {
      return;
    }
    const price = this.getPricesMultiple(model, amt);
    if (price.void) {
      if (
        price.timeCrystal <= this.game.resPool.get("timeCrystal").value &&
        price.void <= this.game.resPool.get("void").value
      ) {
        this.game.resPool.addResEvent("timeCrystal", -price.timeCrystal);
        this.game.resPool.addResEvent("void", -price.void);
        this.doShatter(model, amt);
      }
    } else if (
      price.timeCrystal <= this.game.resPool.get("timeCrystal").value
    ) {
      this.game.resPool.addResEvent("timeCrystal", -price.timeCrystal);
      this.doShatter(model, amt);
    }
  }

  doShatter(model: ShatterTCBtnModel, amt: number): void {
    const game = this.game;
    const timeManager = game.time;
    if (game.calendar.day < 0 && amt >= 500) {
      const badge = game.achievements.getBadge("whatYearIsIt") as Badge;
      // One-time bonus: gain void upon unlocking the basge
      if (!badge.unlocked) {
        // This is more of a joke than anything, so the amount is small
        const voidAmtGained = 3;
        game.resPool.addResEvent("void", voidAmtGained);
        game.achievements.unlockBadge("whatYearIsIt");
        game.msg($I("badges.whatYearIsIt.get", [voidAmtGained]));
      }
      // Silly thing: randomize the fur color of the leader kitten
      if (game.village.leader != null) {
        game.village.leader.color = game.createRandomVarietyAndColor(
          100 /*chance for rare color*/,
          0 /*chance for variety*/,
        )[0]; // extract color information
      }
    }
    if (
      (game.space.getProgram("orbitalLaunch") as SpaceUpgradeMetadata).val == 0
    ) {
      game.achievements.unlockBadge("tardis");
    }

    const factor = game.challenges.getChallenge("1000Years").researched
      ? 5
      : 10;
    const heat_acutoconverted = 1 - 1 / (1 + game.getEffect("heatCompression"));
    if (heat_acutoconverted) {
      timeManager.heat += amt * factor * (1 - heat_acutoconverted);
      const efficiency = 1 + this.game.getEffect("heatEfficiency");
      const blastFurnace = timeManager.getCFU(
        "blastFurnace",
      ) as ChronoforgeUpgradeMetadata;
      blastFurnace.heat =
        (blastFurnace.heat as number) +
        amt * factor * heat_acutoconverted * efficiency;
    } else {
      timeManager.heat += amt * factor;
    }
    //timeManager.shatter(amt);
    if (timeManager.testShatter == 1) {
      timeManager.shatterInGroupCycles(amt);
    }
    //else if(timeManager.testShatter == 2) {timeManager.shatterInCycles(amt);}
    //shatterInCycles is deprecated
    else {
      timeManager.shatter(amt);
    }
  }

  // Shatter TC button will be visible as long as you've seen a time crystal in this run:
  updateVisible(model: ShatterTCBtnModel): void {
    model.visible = this.game.resPool.get("timeCrystal").unlocked;
  }
}
