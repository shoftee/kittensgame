import { ButtonController } from "./ButtonController";
import { ButtonTooltipController } from "../tooltips/ButtonTooltipController";
import { MetadataTooltipController } from "../tooltips/MetadataTooltipController";

export abstract class MetadataBtnController<
  O extends ButtonOptions,
  Meta extends Partial<MetadataSource>,
  M extends MetadataButtonModel<O, Meta> = MetadataButtonModel<O, Meta>,
> extends ButtonController<O, M> {
  protected createTooltipController(): ButtonTooltipController {
    return new MetadataTooltipController();
  }

  initModel(options: O): M {
    const model = super.initModel(options);
    const metadata = this.getMetadata(model);
    if (metadata !== null) {
      model.metadata = metadata;
    }
    return model;
  }

  abstract getMetadata(model: M): Meta | null;

  getDescription(model: M): string | undefined {
    return model.metadata.description;
  }

  protected updateVisible(model: M): void {
    model.visible = model.metadata.unlocked || this.game.devMode;
  }
}
