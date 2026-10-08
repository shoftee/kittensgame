import * as React from "react";

import { ButtonController } from "../ButtonController";
import WButtonLabel from "../WButtonLabel";

export class PraiseBtnController extends ButtonController {
  getName(_model: ButtonModel): React.ReactNode {
    if (this.game.religion.faithRatio > 0) {
      const progressDisplayed = this.game.getDisplayValueExt(
        this.game.religion.getApocryphaBonus() * 100,
        true,
        false,
        3,
      );
      return (
        <>
          <WButtonLabel text={$I("religion.praiseBtn.label")} />
          <div className="progress">[{progressDisplayed}%]</div>
        </>
      );
    } else {
      return $I("religion.praiseBtn.label");
    }
  }

  getDescription(_model: ButtonModel): string {
    return $I("religion.praiseBtn.desc");
  }

  clickHandler(_model: ButtonModel, _event: Event): void {
    this.game.religion.praise();
  }

  getLinks(
    model: ButtonModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}
