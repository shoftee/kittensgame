declare namespace classes.ui {
  declare namespace time {
    declare class ChronoforgeBtnController {
      constructor(game: GamePage);

      game: GamePage;
      controllerOpts: ButtonControllerOpts;
      fetchModel(options: ButtonOptions): BuildingBtnModel;
      fetchExtendedModel(model: ButtonModel): void;
      getDescription(model: ButtonModel): string;
      getLinks(
        model: ButtonModel,
      ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
      buyItem(model: ButtonModel, event?: Event): BuyItemResult;
      off(model: ButtonModel, amt?: number): void;
      on(model: ButtonModel, amt?: number): void;
      offAll(model: ButtonModel): void;
      onAll(model: ButtonModel): void;
    }

    declare class VoidSpaceBtnController {
      constructor(game: GamePage);

      game: GamePage;
      controllerOpts: ButtonControllerOpts;
      fetchModel(options: ButtonOptions): BuildingBtnModel;
      fetchExtendedModel(model: ButtonModel): void;
      getDescription(model: ButtonModel): string;
      getLinks(
        model: ButtonModel,
      ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
      buyItem(model: ButtonModel, event?: Event): BuyItemResult;
      off(model: ButtonModel, amt?: number): void;
      on(model: ButtonModel, amt?: number): void;
      offAll(model: ButtonModel): void;
      onAll(model: ButtonModel): void;
    }

    declare class FixCryochamberBtnController {
      constructor(game: GamePage);

      game: GamePage;
      controllerOpts: ButtonControllerOpts;
      fetchModel(options: ButtonOptions): BuildingBtnModel;
      fetchExtendedModel(model: ButtonModel): void;
      getDescription(model: ButtonModel): string;
      getLinks(
        model: ButtonModel,
      ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
      buyItem(model: ButtonModel, event?: Event): BuyItemResult;
    }
  }
}

declare namespace classes.ui.space {
  declare class PlanetBuildingBtnController {
    constructor(game: GamePage);

    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(options: ButtonOptions): BuildingBtnModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    getLinks(
      model: ButtonModel,
    ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
    sell(event: Event, model: ButtonModel): number;
    hasSellLink(model: ButtonModel): boolean;
    off(model: ButtonModel, amt?: number): void;
    on(model: ButtonModel, amt?: number): void;
    offAll(model: ButtonModel): void;
    onAll(model: ButtonModel): void;
  }
}

declare namespace classes.ui.btn {
  /** Stackable Bonfire building buttons (js/buildings.js). */
  declare class BuildingBtnModernController {
    constructor(game: GamePage);

    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(options: ButtonOptions): BuildingBtnModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    getLinks(
      model: ButtonModel,
    ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
    sell(event: Event, model: ButtonModel): number;
    /** Refunds `end` units without requiring the sell link (core.js:1429). */
    sellInternal(
      model: ButtonModel,
      end: number,
      requireSellLink: boolean,
    ): number;
    hasSellLink(model: ButtonModel): boolean;
    off(model: ButtonModel, amt?: number): void;
    on(model: ButtonModel, amt?: number): void;
    offAll(model: ButtonModel): void;
    onAll(model: ButtonModel): void;
  }

  /** Staged-building buttons with stage/automation links (src/components/buildings/StagingBldBtnController.ts). */
  declare class StagingBldBtnController extends BuildingBtnModernController {}
}
