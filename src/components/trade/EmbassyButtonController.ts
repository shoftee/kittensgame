import EmbassyData from "../../data/embassy-data";
import { BuildingStackableBtnController } from "../BuildingStackableBtnController";
import { ButtonTooltipController } from "../../tooltips/ButtonTooltipController";
import { EmbassyButtonTooltipController } from "../../tooltips/EmbassyButtonTooltipController";

export class EmbassyButtonController extends BuildingStackableBtnController<
  EmbassyBtnModel,
  EmbassyMetadata
> {
  protected createTooltipController(): ButtonTooltipController {
    return new EmbassyButtonTooltipController();
  }

  getMetaChangedEvent(): undefined {
    return undefined;
  }

  //Since all embassies have the same name by default, that'd make the "cheapest embassy"
  // queued item really confusing to use.  So, we use use custom behavior to change the
  // displayed name of the embassy, but only for the tooltip of an item in the queue.
  initModel(options: EmbassyTooltipOptions): EmbassyBtnModel {
    const model = super.initModel(options);
    model.tooltipName = Boolean(options.isInQueue);
    return model;
  }

  getMetadata(model: EmbassyBtnModel): EmbassyMetadata {
    if (!model.metaCached) {
      const race = model.options.race;
      model.metaCached = {
        name: race.name,
        label: model.isInQueue
          ? $I("trade.embassy.queue.item", [race.title])
          : $I("trade.embassy.label"),
        description: $I("trade.embassy.desc"),
        val: race.embassyLevel,
        on: race.embassyLevel,
      };
    }
    return model.metaCached;
  }

  getPrices(model: EmbassyBtnModel): ResourcePrice[] {
    return EmbassyData.getPrices(model.options.race, this.game);
  }

  fetchModel(options: EmbassyTooltipOptions): EmbassyBtnModel {
    const model = super.fetchModel(options);
    model.pinLink = this._newLink(model);
    return model;
  }

  getLinks(model: EmbassyBtnModel): ButtonSegmentModel[] {
    return [model.pinLink];
  }

  _newLink(model: EmbassyBtnModel): ButtonSegmentModel {
    const race = model.options.race;
    return {
      title: race.pinned ? "[v]" : "[ ]",
      tooltip: race.pinned
        ? $I("trade.embassy.pinned")
        : $I("trade.embassy.unpinned"),
      handler: function () {
        if (!race.embassyLevel) {
          return;
        }
        race.pinned = !race.pinned;
      },
    };
  }

  incrementValue(model: EmbassyBtnModel): void {
    super.incrementValue(model);
    model.options.race.embassyLevel++;
  }

  decrementValue(model: EmbassyBtnModel): void {
    super.decrementValue(model);
    model.options.race.embassyLevel--;
  }

  hasSellLink(_model: EmbassyBtnModel): boolean {
    return false;
  }

  updateVisible(model: EmbassyBtnModel): void {
    model.visible = this.game.science.get("writing").researched;
  }

  buyItem(model: EmbassyBtnModel, event?: Event): BuyItemResult {
    //Fail if the race in question isn't unlocked yet:
    if (!model.options.race.unlocked) {
      return {
        itemBought: false,
        reason: "not-unlocked",
      };
    }
    //Fail if the prerequisite tech isn't researched:
    if (!this.game.science.get("writing").researched) {
      console.log(
        "Failed to buy embassy because embassies aren't unlocked yet.",
      );
      return {
        itemBought: false,
        reason: "not-unlocked",
      };
    }
    //Else, this embassy is unlocked, so proceed:
    return super.buyItem(model, event);
  }

  build(model: EmbassyBtnModel, opts: number): number {
    const counter = super.build(model, opts);
    if (!counter) {
      return 0; //Skip triggers & undo if nothing was built
    }

    this.game.diplomacy.triggerOnEmbassyCountChanged();

    const undo = this.game.registerUndoChange();
    undo.addEvent(
      this.game.diplomacy.id,
      {
        action: "buildEmbassy",
        race: model.options.race, //Reference to the race object
        val: counter,
      },
      counter == 1
        ? $I("ui.undo.diplomacy.build.one.embassy", [model.options.race.title])
        : $I("ui.undo.diplomacy.build.many.embassies", [
            counter,
            model.options.race.title,
          ]),
    );
    return counter;
  }
}

registerClass(
  "classes.diplomacy.ui.EmbassyButtonController",
  EmbassyButtonController,
);
