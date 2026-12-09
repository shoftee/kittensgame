import { ButtonController } from "../ButtonController";

export class BiomeBtnController extends ButtonController<
  BiomeButtonOptions,
  BiomeBtnModel
> {
  private _biomeCache: Partial<Record<BiomeName, Biome>>;

  constructor(game: GamePage, controllerOpts?: ButtonControllerOpts) {
    super(game, controllerOpts);
    this._biomeCache = {};
  }

  _getBiome(id: BiomeName): Biome {
    if (!this._biomeCache) {
      this._biomeCache = {};
    }
    if (!this._biomeCache[id]) {
      this._biomeCache[id] = this.game.village.getBiome(id);
    }
    return this._biomeCache[id];
  }

  fetchModel(options: BiomeButtonOptions): BiomeBtnModel {
    const biome = this._getBiome(options.id);

    const model = super.fetchModel(options);
    model.metadata = biome;
    model.togglable = true;
    model.offLinks = [
      { id: "off1", title: "-", handler: () => this.off(model) },
      {
        id: "offAll",
        title: "-" + $I("btn.all.minor"),
        handler: () => this.offAll(model),
      },
    ];
    model.addLinks = [
      {
        id: "add1",
        title: "+",
        cssClass:
          biome.val !== undefined && (biome.on || 0) < biome.val
            ? "enabled"
            : undefined,
        handler: () => this.on(model),
      },
      {
        id: "addAll",
        title: "+" + $I("btn.all.minor"),
        handler: () => this.onAll(model),
      },
    ];

    return model;
  }

  getLinks(
    model: BiomeBtnModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return [model.offLinks, model.addLinks];
  }

  clickHandler(model: BiomeBtnModel, _event?: Event): void {
    const map = this.game.village.map;
    if (map.energy <= 0 || map.squad.hp <= 0) {
      // Not enough resources to explore
      return;
    }

    const biome = model.metadata;
    console.log("CURRENT BIOME:", biome);

    map.currentBiome = biome.name;
    map.lastBiome = biome.name;
  }

  getName(model: BiomeBtnModel): string {
    const map = this.game.village.map;
    const biome = this._getBiome(model.options.id);
    let name = biome.title;

    if (biome.val !== undefined && biome.val > 0) {
      name += ", lv." + biome.on;
    }

    if (biome.cp) {
      const toLevel = map.toLevel(biome);
      // TODO: color text red if out of catnip, otherwise it is very confusing
      name += " [" + ((biome.cp / toLevel) * 100).toFixed(2) + "%]";

      // mark current biome for visual identification
      if (map.currentBiome == model.options.id) {
        name = "-> " + name;
      }
    }

    return name;
  }

  getDescription(model: BiomeBtnModel): string {
    // does not recalc, use proper attachTooltip and override this
    // const biome = this._getBiome(model.options.id);
    // const toLevel = this.game.village.map.toLevel(biome);
    // return biome.desc + ", cp: " + biome.cp.toFixed(2) + " / " + toLevel.toFixed(2);
    return this._getBiome(model.options.id).desc as string;
  }

  metadataHasChanged(_model: BiomeBtnModel): void {
    this.game.village.map.updateEffectCached();
  }

  buyItem(model: BiomeBtnModel, event?: Event): BuyItemResult {
    this.game.ui.render();
    return super.buyItem(model, event);
  }

  on(model: BiomeBtnModel, amt?: number): void {
    amt = amt || 1;
    const biome = model.metadata;
    const maxLevels = biome.val as number;
    if (amt > maxLevels - (biome.on || 0)) {
      amt = maxLevels - (biome.on || 0);
    }
    if ((biome.on || 0) + amt <= maxLevels) {
      biome.on = (biome.on || 0) + amt;
      biome.cp = 0;
      biome.fauna = [];
      this.metadataHasChanged(model);
    }
  }

  off(model: BiomeBtnModel, amt?: number): void {
    amt = amt || 1;
    const biome = model.metadata;
    if (amt > (biome.on || 0)) {
      amt = biome.on || 0;
    }
    if ((biome.on || 0) >= amt) {
      biome.on = (biome.on as number) - amt;
      biome.cp = 0;
      biome.fauna = [];
      this.metadataHasChanged(model);
    }
  }

  onAll(model: BiomeBtnModel): void {
    const biome = model.metadata;
    if ((biome.on || 0) < (biome.val as number)) {
      biome.on = biome.val;
      biome.cp = 0;
      biome.fauna = [];
      this.metadataHasChanged(model);
    }
  }

  offAll(model: BiomeBtnModel): void {
    const biome = model.metadata;
    if (biome.on) {
      biome.on = 0;
      biome.cp = 0;
      biome.fauna = [];
      this.metadataHasChanged(model);
    }
  }

  protected updateVisible(model: BiomeBtnModel): void {
    model.visible = this._getBiome(model.options.id).unlocked;
  }

  protected updateEnabled(model: BiomeBtnModel): void {
    const map = this.game.village.map;
    if (
      map.energy <= 0 ||
      map.squad.hp <= 0 ||
      map.squad.hp < map.getMaxHP() * 0.2
    ) {
      // Not enough resources to explore
      model.enabled = false;
      return;
    }

    super.updateEnabled(model);
  }
}
