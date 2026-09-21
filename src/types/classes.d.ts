declare namespace classes.ui {
  declare class ChallengeBtnController {
    constructor(game: GamePage);

    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(options: ButtonOptions): ButtonModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
  }

  declare namespace time {
    declare class AccelerateTimeBtnController {
      constructor(game: GamePage);

      game: GamePage;
      controllerOpts: ButtonControllerOpts;
      fetchModel(options: ButtonOptions): AccelerateTimeBtnModel;
      fetchExtendedModel(model: ButtonModel): void;
      getDescription(model: ButtonModel): string;
      buyItem(): BuyItemResult;
    }

    declare class ShatterTCBtnController {
      constructor(game: GamePage);

      game: GamePage;
      controllerOpts: ButtonControllerOpts;
      fetchModel(options: ButtonOptions): ShatterTCBtnModel;
      fetchExtendedModel(model: ButtonModel): void;
      getDescription(model: ButtonModel): string;
      buyItem(model: ButtonModel, event?: Event): BuyItemResult;
    }

    declare class UseHeatBtnController {
      constructor(game: GamePage);

      game: GamePage;
      controllerOpts: ButtonControllerOpts;
      fetchModel(options: ButtonOptions): UseHeatBtnModel;
      fetchExtendedModel(model: ButtonModel): void;
      getDescription(model: ButtonModel): string;
      buyItem(model: ButtonModel, event?: Event): BuyItemResult;
    }

    declare class ChronoforgeBtnController {
      constructor(game: GamePage);

      game: GamePage;
      controllerOpts: ButtonControllerOpts;
      fetchModel(options: ButtonOptions): BuildingBtnModel;
      fetchExtendedModel(model: ButtonModel): void;
      getDescription(model: ButtonModel): string;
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
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
    sell(event: Event, model: ButtonModel): number;
    hasSellLink(model: ButtonModel): boolean;
    off(model: ButtonModel, amt?: number): void;
    on(model: ButtonModel, amt?: number): void;
    offAll(model: ButtonModel): void;
    onAll(model: ButtonModel): void;
  }
}

declare namespace classes.diplomacy.ui {
  declare class EmbassyButtonController {
    constructor(game: GamePage);

    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(
      options: EmbassyTooltipOptions,
    ): ButtonModel<EmbassyTooltipOptions>;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
  }

  declare class AutoPinnedButtonController {
    constructor(game: GamePage);

    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(
      options: ButtonOptions & { race: Race },
    ): ButtonModel<ButtonOptions & { race: Race }>;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
  }
}

declare namespace classes.trade.ui {
  declare class SendExplorersButtonController {
    constructor(game: GamePage);

    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(options: ButtonOptions): ButtonModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
    clickHandler(model: ButtonModel, event?: Event): void;
  }
}
