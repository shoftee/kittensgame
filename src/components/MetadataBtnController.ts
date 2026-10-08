import { ButtonController } from "./ButtonController";

export abstract class MetadataBtnController<
  O extends ButtonOptions,
  Meta extends MetadataSource,
  M extends MetadataButtonModel<O, Meta> = MetadataButtonModel<O, Meta>,
> extends ButtonController<O, M> {
  initModel(options: O): M {
    const model = super.initModel(options);
    const metadata = this.getMetadata(model);
    if (metadata !== null) {
      model.metadata = metadata;
    }
    return model;
  }

  abstract getMetadata(model: M): Meta | null;

  getEffects(model: M): Record<string, number> | undefined {
    return model.metadata.effects;
  }

  getTotalEffects(model: M): Record<string, number> | undefined {
    return model.metadata.totalEffectsCached;
  }

  getDescription(model: M): string {
    const description = model.metadata.description;
    return typeof description != "undefined" ? description : "";
  }

  getFlavor(model: M): string {
    const flavor = model.metadata.flavor;
    return typeof flavor != "undefined" ? flavor : "";
  }

  updateVisible(model: M): void {
    model.visible = model.metadata.unlocked || this.game.devMode;
  }
}
