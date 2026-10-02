type PolicyBuyEvent = Event & { boughtByQueue?: boolean };

type PolicyBuyDecision = { reason: BuyItemReason };

export class PolicyBtnController
  extends com.nuclearunicorn.game.ui.BuildingNotStackableBtnController
{
  declare game: GamePage;
  declare controllerOpts: ButtonControllerOpts;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
  }

  defaults(): BuildingBtnModel {
    const result = super.defaults();
    result.tooltipName = true;
    result.simplePrices = false;
    return result;
  }

  getMetadata(model: PolicyBtnModel): Policy {
    if (!model.metaCached) {
      model.metaCached = this.game.science.getPolicy(model.options.id);
    }
    return model.metaCached;
  }

  getName(model: PolicyBtnModel): string {
    const meta = model.metadata;
    if (meta.blocked) {
      const label =
        '<div class="label"><span class="label-content">' +
        meta.label +
        "</span></div>";
      return label + "<div>" + $I("btn.blocked.capital") + "</div>";
    }

    return super.getName(model);
  }

  getPrices(model: PolicyBtnModel): ResourcePrice[] {
    const meta = model.metadata;
    const policyFakeBought = this.game.getEffect("policyFakeBought");
    const prices: ResourcePrice[] = [];
    for (let i = 0; i < meta.prices.length; i++) {
      prices.push({
        val: meta.prices[i].val * Math.pow(1.25, policyFakeBought),
        name: meta.prices[i].name,
      });
    }
    return prices;
  }

  updateVisible(model: PolicyBtnModel): void {
    const meta = model.metadata;
    model.visible = meta.unlocked as boolean;
    if (meta.researched && this.game.science.policyToggleResearched) {
      model.visible = false;
    }
    if (meta.blocked && this.game.science.policyToggleBlocked) {
      model.visible = false;
    }
    //uncomment when no longer debugging the code
    /*
			if (
				(meta.researched || meta.locked) &&
				this.game.science.hideResearched
			){
				model.visible = false;
			}
		*/
  }

  updateEnabled(model: PolicyBtnModel): void {
    super.updateEnabled(model);
    if (model.metadata.blocked) {
      model.enabled = false;
    }
  }

  /**
   * This function is to be called when the player (or the queue) tries to buy a policy.
   * Determines if a policy has a specific reason why the player cannot buy it at the current time.
   * @param model   object   The model representing the policy
   * @param game    object   The game object
   * @param skipConfirmation   boolean   If true, policies will be bought without asking the player "are you sure?"
   * 		If true, this overrides game.opts.noConfirm.
   * 		If false, respects game.opts.noConfirm.
   * @return An object with one field:
   * 	reason	string	If we can't buy it, why not?  If we can buy it, returns
   * 	      	      	"paid-for" regardless of whether we can actually afford it or not.
   */
  shouldBeBought(
    model: PolicyBtnModel,
    game: GamePage,
    skipConfirmation?: boolean,
  ): PolicyBuyDecision {
    // fail checks:
    if (
      this.game.village.leader &&
      model.metadata.requiredLeaderJob &&
      this.game.village.leader.job != model.metadata.requiredLeaderJob
    ) {
      const jobTitle = (
        this.game.village.getJob(model.metadata.requiredLeaderJob) as Job
      ).title;
      this.game.msg(
        $I("msg.policy.wrongLeaderJobForResearch", [
          model.metadata.label,
          jobTitle,
        ]),
        "important",
      );
      return { reason: "blocked" };
    } else if (
      model.metadata.name == "transkittenism" &&
      (this.game.bld.getBuildingExt("aiCore") as BuildingExt).meta.effects[
        "aiLevel"
      ] >= 15
    ) {
      this.game.msg($I("msg.policy.aiNotMerges"), "alert", "ai");
      return { reason: "blocked" };
    } else if (
      model.metadata.name == "upfrontPayment" &&
      // Check to see if the player can afford the upfront cost for all active Pacts
      this.game.resPool.get("necrocorn").value <
        (model.metadata.effects as Record<string, number>)[
          "pactNecrocornUpfrontCost"
        ] *
          this.game.religion.pactsManager.countActivePacts() +
          this.getPrices(model)[0].val
    ) {
      // costOfThisPolicy, which takes into account increase from Pacifism Challenge
      const requiredPayment =
        (model.metadata.effects as Record<string, number>)[
          "pactNecrocornUpfrontCost"
        ] * this.game.religion.pactsManager.countActivePacts(); // This code duplication makes me frowny
      this.game.msg(
        $I("msg.policy.cannotPayUpfront", [
          requiredPayment,
          this.game.resPool.get("necrocorn").title,
        ]),
        "important",
      );
      return { reason: "blocked" };
    } else if (model.metadata.blocked != true) {
      for (let i = 0; i < model.metadata.blocks.length; i++) {
        if (this.game.science.getPolicy(model.metadata.blocks[i]).researched) {
          model.metadata.blocked = true;
          return { reason: "blocked" };
        }
      }
      if (game.opts.noConfirm || skipConfirmation) {
        return { reason: "paid-for" };
      }
      return { reason: "require-confirmation" };
    }
    // Else, the policy was blocked:
    return { reason: "blocked" };
  }

  buyItem(model: PolicyBtnModel, event?: PolicyBuyEvent): BuyItemResult {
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
    const extendedInfo = this.shouldBeBought(
      model,
      this.game,
      event && event.boughtByQueue /*skipConfirmation*/,
    );

    if (extendedInfo.reason == "require-confirmation") {
      const def = new dojo.Deferred();
      const self = this;
      self.game.ui.confirm(
        $I("policy.confirmation.title"),
        $I("policy.confirmation.title"),
        function () {
          self._buyItem_step2(model);
          def.callback({ itemBought: true, reason: "paid-for" });
        },
        function () {
          def.callback({ itemBought: false, reason: "player-denied" });
        },
      );
      return {
        itemBought: false,
        reason: "require-confirmation",
        def: def,
      };
    } else if (extendedInfo.reason !== "paid-for") {
      return {
        itemBought: false,
        reason: extendedInfo.reason,
      };
    } else {
      this._buyItem_step2(model);
      return {
        itemBought: true,
        reason: this.game.devMode ? "dev-mode" : "paid-for",
      };
    }
  }

  _buyItem_step2(model: PolicyBtnModel): void {
    this.payPrice(model);
    this.onPurchase(model);
    const meta = model.metadata;
    if (meta.calculateEffects) {
      meta.calculateEffects(meta, this.game);
    }
    this.game.render();
  }

  onPurchase(model: PolicyBtnModel): void {
    super.onPurchase(model);
    const meta = model.metadata;
    if (meta.blocks) {
      for (const i in meta.blocks) {
        const policy = this.game.science.getPolicy(meta.blocks[i]);
        policy.blocked = true;
      }
    }
    if (meta.onResearch) {
      meta.onResearch(this.game);
    }
  }

  fetchModel(options: PolicyButtonOptions): PolicyBtnModel {
    return super.fetchModel(options);
  }

  fetchExtendedModel(model: BuildingBtnModel): void {
    super.fetchExtendedModel(model);
  }

  getDescription(model: BuildingBtnModel): string {
    return super.getDescription(model);
  }

  getLinks(
    model: BuildingBtnModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}

registerClass("classes.ui.PolicyBtnController", PolicyBtnController);
