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

  declare class PrestigeBtnController {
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

  declare class ChallengeBtnController {
    constructor(game: GamePage);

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
  interface TransformBtnControllerOpts {
    updateVisible?(this: TransformBtnController, model: ButtonModel): void;
    gainedResource?: string;
    gainMultiplier?(this: TransformBtnController): number;
    applyAtGain?(this: TransformBtnController, priceCount: number): void;
    overcapMsgID?: string;
    logTextID?: string;
    logfilterID?: string;
  }

  declare class TransformBtnController {
    constructor(game: GamePage, controllerOpts?: TransformBtnControllerOpts);

    game: GamePage;
    controllerOpts: TransformBtnControllerOpts;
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
  }

  declare class SacrificeUnicornBtnController extends TransformBtnController {
    constructor(game: GamePage);
  }

  declare class SacrificeAlicornsBtnController extends TransformBtnController {
    constructor(game: GamePage);
  }

  declare class RefineTCBtnController extends TransformBtnController {
    constructor(game: GamePage);
  }

  declare class RefineTearsBtnController {
    constructor(game: GamePage);

    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(options: ButtonOptions): RefineTearsBtnModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    getLinks(
      model: ButtonModel,
    ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
    buyItem(
      model: ButtonModel,
      event?: Event | null,
      count?: number,
    ): BuyItemResult;
    hasResources(model: ButtonModel, prices?: ResourcePrice[]): boolean;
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

declare namespace classes.diplomacy.ui {
  declare class EmbassyButtonController {
    constructor(game: GamePage);

    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(options: EmbassyTooltipOptions): EmbassyBtnModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    getLinks(
      model: ButtonModel,
    ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
  }

  declare class AutoPinnedButtonController {
    constructor(game: GamePage);

    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(options: ButtonOptions): AutoPinnedBtnModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    getLinks(
      model: ButtonModel,
    ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
  }

  declare class FeedEldersButtonController {
    constructor(game: GamePage);

    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(options: ButtonOptions): ButtonModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
    clickHandler(model: ButtonModel, event?: Event): void;
  }

  declare class BcoinTradeButtonController {
    constructor(game: GamePage);

    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(options: BcoinTradeOptions): ButtonModel<BcoinTradeOptions>;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
    clickHandler(model: ButtonModel, event?: Event): void;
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
    getLinks(
      model: ButtonModel,
    ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
    clickHandler(model: ButtonModel, event?: Event): void;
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

declare namespace classes.game.ui {
  /** The Gather catnip core button (js/buildings.js). */
  declare class GatherCatnipButtonController {
    constructor(game: GamePage);

    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(options: ButtonOptions): ButtonModel;
    fetchExtendedModel(model: ButtonModel): void;
    getName(model: ButtonModel): string;
    getDescription(model: ButtonModel): string;
    getLinks(
      model: ButtonModel,
    ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
  }

  /** The Refine catnip core button with its x100 link (js/buildings.js). */
  declare class RefineCatnipButtonController {
    constructor(game: GamePage);

    game: GamePage;
    controllerOpts: ButtonControllerOpts;
    fetchModel(options: ButtonOptions): RefineCatnipBtnModel;
    fetchExtendedModel(model: ButtonModel): void;
    getDescription(model: ButtonModel): string;
    getLinks(
      model: ButtonModel,
    ): Array<ButtonSegmentModel | ButtonSegmentModel[]>;
    buyItem(model: ButtonModel, event?: Event): BuyItemResult;
  }
}
