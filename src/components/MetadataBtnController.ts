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

  getDescription(model: M): string | undefined {
    return model.metadata.description;
  }

  getFlavor(model: M): string | undefined {
    return model.metadata.flavor;
  }

  updateVisible(model: M): void {
    model.visible = model.metadata.unlocked || this.game.devMode;
  }
}
