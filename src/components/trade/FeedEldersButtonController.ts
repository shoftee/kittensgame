import { ButtonController } from "../ButtonController";

export class FeedEldersButtonController extends ButtonController {
  getName(_model: ButtonModel): string {
    return $I("trade.msg.elders.feed");
  }

  getDescription(_model: ButtonModel): string {
    return $I("trade.msg.elders.feed.desc");
  }

  clickHandler(_model: ButtonModel, event: MouseEvent | KeyboardEvent): void {
    const batchSize = event.shiftKey
      ? 10000
      : event.ctrlKey || event.metaKey
        ? (this.game.opts.batchSize ?? 1)
        : 1;
    this.game.diplomacy.feedElders(batchSize);
  }
}
