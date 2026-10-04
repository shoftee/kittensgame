declare namespace classes.ui {
  declare namespace time {
    declare class ChronoforgeBtnController {
      constructor(game: GamePage);

      game: GamePage;
      controllerOpts: ButtonControllerOpts;
      fetchModel(options: ButtonOptions): ChronoforgeBtnModel;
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
      fetchModel(options: ButtonOptions): VoidSpaceBtnModel;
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
    fetchModel(options: ButtonOptions): PlanetBuildingBtnModel;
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
    fetchModel(options: ButtonOptions): BuildingBtnModernModel;
    fetchExtendedModel(model: BuildingBtnModernModel): void;
    getDescription(model: BuildingBtnModernModel): string;
    getLinks(
      model: BuildingBtnModernModel,
    ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
    buyItem(model: BuildingBtnModernModel, event?: Event): BuyItemResult;
    sell(event: Event, model: BuildingBtnModernModel): number;
    /** Refunds `end` units without requiring the sell link (core.js:1429). */
    sellInternal(
      model: BuildingBtnModernModel,
      end: number,
      requireSellLink: boolean,
    ): number;
    hasSellLink(model: BuildingBtnModernModel): boolean;
    off(model: BuildingBtnModernModel, amt?: number): void;
    on(model: BuildingBtnModernModel, amt?: number): void;
    offAll(model: BuildingBtnModernModel): void;
    onAll(model: BuildingBtnModernModel): void;
  }
}
