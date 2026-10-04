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
