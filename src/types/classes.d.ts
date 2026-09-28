declare namespace classes.ui {
  declare class PolicyBtnController {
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

  declare class TranscendenceBtnController {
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

  declare namespace time {
    declare class AccelerateTimeBtnController {
      constructor(game: GamePage);

      game: GamePage;
      controllerOpts: ButtonControllerOpts;
      fetchModel(options: ButtonOptions): AccelerateTimeBtnModel;
      fetchExtendedModel(model: ButtonModel): void;
      getDescription(model: ButtonModel): string;
      getLinks(
        model: ButtonModel,
      ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
      buyItem(): BuyItemResult;
    }

    declare class ShatterTCBtnController {
      constructor(game: GamePage);

      game: GamePage;
      controllerOpts: ButtonControllerOpts;
      fetchModel(options: ButtonOptions): ShatterTCBtnModel;
      fetchExtendedModel(model: ButtonModel): void;
      getDescription(model: ButtonModel): string;
      getLinks(
        model: ButtonModel,
      ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
      buyItem(model: ButtonModel, event?: Event): BuyItemResult;
    }

    declare class UseHeatBtnController {
      constructor(game: GamePage);

      game: GamePage;
      controllerOpts: ButtonControllerOpts;
      fetchModel(options: ButtonOptions): UseHeatBtnModel;
      fetchExtendedModel(model: ButtonModel): void;
      getDescription(model: ButtonModel): string;
      getLinks(
        model: ButtonModel,
      ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
      buyItem(model: ButtonModel, event?: Event): BuyItemResult;
    }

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

declare namespace classes.ui.religion {
  declare class TransformBtnController {
    constructor(game: GamePage);

    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(options: ButtonOptions): TransformBtnModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    getLinks(
      model: ButtonModel,
    ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
    hasResources(model: ButtonModel, prices?: ResourcePrice[]): boolean;
    getCanAfford(model: ButtonModel): number;
    transform(
      model: ButtonModel,
      divider: number,
      event?: Event,
      callback?: (result: boolean) => void,
    ): void;
    transformFixed(
      model: ButtonModel,
      amt: number,
      event?: Event,
      callback?: (result: boolean) => void,
    ): void;
    /** What one batch gains; subclasses override. */
    _gain(): ResourceConversionGain;
    /** The messages this conversion reports itself with; subclasses override. */
    _log(): ResourceConversionLog;
    _cost(model: ButtonModel): ResourceConversionCost;
    /** Performs the conversion; subclasses override to add their own side effects. */
    _transform(model: ButtonModel, amt: number): boolean;
  }

  declare class SacrificeUnicornBtnController extends TransformBtnController {
    constructor(game: GamePage);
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

declare namespace classes.village.ui {
  /** Plain-priced village buttons (manage/promote/unwrap). */
  declare class VillageButtonController {
    constructor(game: GamePage, controllerOpts?: ButtonControllerOpts);

    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(options: ButtonOptions): ButtonModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    getLinks(
      model: ButtonModel,
    ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
  }

  /** The Send hunters button (js/village.js). */
  declare class HuntButtonController {
    constructor(game: GamePage);

    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(options: ButtonOptions): HuntBtnModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    getLinks(
      model: ButtonModel,
    ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
  }

  /** The Hold Festival button (js/village.js). */
  declare class FestivalButtonController {
    constructor(game: GamePage);

    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(options: ButtonOptions): FestivalBtnModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    getLinks(
      model: ButtonModel,
    ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
  }
}

declare namespace classes.village.ui.map {
  /** The Upgrade HQ stackable button on the map overview (js/village.js). */
  declare class UpgradeHQController {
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

declare namespace classes.ui.village {
  /** The explore-map biome buttons (js/village.js). */
  declare class BiomeBtnController {
    constructor(game: GamePage);

    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(options: ButtonOptions): BiomeBtnModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    getLinks(
      model: ButtonModel,
    ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
    off(model: BiomeBtnModel, amt?: number): void;
    on(model: BiomeBtnModel, amt?: number): void;
    offAll(model: BiomeBtnModel): void;
    onAll(model: BiomeBtnModel): void;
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
    hasSellLink(model: ButtonModel): boolean;
    off(model: ButtonModel, amt?: number): void;
    on(model: ButtonModel, amt?: number): void;
    offAll(model: ButtonModel): void;
    onAll(model: ButtonModel): void;
  }

  /** Staged-building buttons with stage/automation links (js/buildings.js). */
  declare class StagingBldBtnController extends BuildingBtnModernController {}
}
