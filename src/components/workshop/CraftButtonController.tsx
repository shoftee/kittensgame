import * as React from "react";

import { ButtonController } from "../ButtonController";
import { ButtonTooltipController } from "../../tooltips/ButtonTooltipController";
import WButtonLabel from "../WButtonLabel";

export class CraftButtonController extends ButtonController<
  CraftButtonOptions,
  CraftBtnModel
> {
  protected createTooltipController(): ButtonTooltipController {
    return new ButtonTooltipController({ simplePrices: false });
  }

  defaults(): CraftBtnModel {
    const result = super.defaults();
    result.hasResourceHover = true;
    return result;
  }

  initModel(options: CraftButtonOptions): CraftBtnModel {
    const model = super.initModel(options);
    model.craft = this.getCraft(model);
    return model;
  }

  getCraft(model: CraftBtnModel): CraftRecipe {
    return this.game.workshop.getCraft(model.options.recipe);
  }

  protected getRecipeKey(model: CraftBtnModel): FulfillmentKey {
    return `craft:${model.craft.name}`;
  }

  getPrices(model: CraftBtnModel): ResourcePrice[] {
    return this.game.workshop.getCraftPrice(model.craft);
  }

  protected updateVisible(model: CraftBtnModel): void {
    model.visible = model.craft.unlocked;
  }

  getName(model: CraftBtnModel): React.ReactNode {
    const craft = model.craft;
    if (
      this.game.science.get("mechanization").researched &&
      craft.value != 0 &&
      typeof craft.progress !== "undefined"
    ) {
      const progressNumber = Math.trunc(craft.progress * 100);
      let progressDisplayed = progressNumber.toFixed(0);
      if (progressNumber > 99) {
        progressDisplayed = "99";
      } else if (progressNumber < 10) {
        progressDisplayed = "0" + progressDisplayed;
      }

      return (
        <>
          <WButtonLabel text={model.craft.label as string} />
          <div>({craft.value})</div>
          <div className="progress">[{progressDisplayed}%]</div>
        </>
      );
    } else {
      return model.craft.label as string;
    }
  }

  getDescription(model: CraftBtnModel): string {
    const craft = model.craft;
    let desc = craft.description as string;

    let craftBonus = this.game.getResCraftRatio(craft.name);
    if (craft.name != "wood") {
      craftBonus -= this.game.getCraftRatio();
    }

    if (craftBonus > 0) {
      desc +=
        "<br /><br />" +
        $I("workshop.craftBtn.desc.effectivenessBonus", [
          this.game.getDisplayValueExt(100 * craftBonus, false, false, 0),
        ]);
    }

    if (this.game.science.get("mechanization").researched) {
      desc +=
        "<br /><br />" + $I("workshop.craftBtn.desc.tier") + ": " + craft.tier;

      const tierBonus =
        this.game.getEffect("t" + craft.tier + "CraftRatio") +
          this.game.getEffect("UniversalKnowHow") || 1;
      if (tierBonus != 1) {
        desc +=
          "<br />" +
          $I("workshop.craftBtn.desc.craftRatio") +
          ": " +
          this.game.getDisplayValueExt(
            (100 * (tierBonus - 1)).toFixed(),
            true,
          ) +
          "%";
      }

      if (craft.progressHandicap != 1) {
        const difficulty = this.game.getDisplayValueExt(
          (-100 * (1 - 1 / (craft.progressHandicap as number))).toFixed(2),
          true,
        );
        desc +=
          "<br />" +
          $I("workshop.craftBtn.desc.progressHandicap") +
          ": " +
          difficulty +
          "%";
      }

      if (craft.value != 0) {
        const craftsPerSecond =
          this.game.workshop.getEffectEngineer(craft.name, false) *
          this.game.getTicksPerSecondUI();
        if (craftsPerSecond <= 0) {
          desc +=
            "<br />=> " + $I("workshop.craftBtn.desc.countdown", ["&infin;"]);
        } else if (craftsPerSecond <= 0.5) {
          const countdown = (1 / craftsPerSecond).toFixed(0);
          desc +=
            "<br />=> " + $I("workshop.craftBtn.desc.countdown", [countdown]);
        } else {
          desc +=
            "<br />=> " +
            $I("workshop.craftBtn.desc.craftsPerSecond", [
              this.game.getDisplayValueExt(craftsPerSecond),
            ]);
        }
      }
    }
    return desc;
  }

  assignCraftJob(model: CraftBtnModel, value: number): void {
    //TODO, assign one kitten, not just a value to manage with exp
    const craft = model.craft;

    const valueCorrected =
      this.game.village.getFreeEngineers() > value
        ? value
        : this.game.village.getFreeEngineers();

    let valueAdded = 0;
    for (let i = 0; i < valueCorrected; i++) {
      const success = this.game.village.sim.assignCraftJob(craft);

      if (success) {
        valueAdded += 1;
      } else {
        break;
      }
    }
    craft.value = (craft.value as number) + valueAdded;
    this.game.workshopTab.updateTab();
  }

  unassignCraftJob(model: CraftBtnModel, value: number): void {
    //TODO, aunssign one kitten, not just a value to manage with exp
    const craft = model.craft;
    const valueCorrected =
      (craft.value ?? 0) > value ? value : (craft.value as number);

    craft.value = (craft.value as number) - valueCorrected;
    for (let i = 0; i < valueCorrected; i++) {
      this.game.village.sim.unassignCraftJob(craft);
    }
    this.game.workshopTab.updateTab();
  }

  fetchModel(options: CraftButtonOptions): CraftBtnModel {
    const model = super.fetchModel(options);
    if (this.game.science.get("mechanization").researched) {
      // TODO(shoftee): this conflates controller and view behavior — it derives
      // whether enough engineers exist for each batch size (a model concern)
      // while emitting fully-formed craft link models with handlers and enabled
      // flags (a view concern). Consider splitting the two.
      //We will generate links for assigning/unassigning this many engineers:
      const LINK_AMOUNTS = [5, 25, 100];

      //Links for +/- 1
      model.unassignCraftLinks = [
        {
          id: "unassign",
          title: "[-]",
          handler: () => {
            this.unassignCraftJob(model, 1);
          },
          enabled: true,
        },
      ];
      model.assignCraftLinks = [
        {
          id: "assign",
          title: "[+]",
          handler: () => {
            this.assignCraftJob(model, 1);
          },
          enabled: true,
        },
      ];
      //Links for +/- amt, where amt is specified in LINK_AMOUNTS
      //(Generate only if we have at least as many engineers as amt.)
      LINK_AMOUNTS.forEach((amt) => {
        if (this.game.village.getWorkerKittens("engineer") < amt) {
          return; //Skip generating links for this amt
        }
        model.unassignCraftLinks.push({
          id: "unassign" + amt,
          title: "[-" + amt + "]",
          handler: () => {
            this.unassignCraftJob(model, amt);
          },
          enabled: true,
        });
        model.assignCraftLinks.push({
          id: "assign" + amt,
          title: "[+" + amt + "]",
          handler: () => {
            this.assignCraftJob(model, amt);
          },
          enabled: true,
        });
      });
    } else {
      model.assignCraftLinks = [];
      model.unassignCraftLinks = [];
    }
    return model;
  }

  getLinks(
    model: CraftBtnModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return [model.unassignCraftLinks, model.assignCraftLinks];
  }

  buyItem(model: CraftBtnModel, _event?: Event): BuyItemResult {
    const wasCraftSuccessful = this.game.workshop.craft(model.craft.name, 1);
    if (wasCraftSuccessful) {
      return {
        itemBought: true,
        reason: "paid-for",
      };
    } else {
      return {
        itemBought: false,
        reason: "cannot-afford",
      };
    }
  }
}
