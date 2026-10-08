import * as React from "react";

import { ButtonController } from "../ButtonController";
import WButtonLabel from "../WButtonLabel";

export class ResetFaithBtnController extends ButtonController {
  getName(_model: ButtonModel): React.ReactNode {
    const ttPlus1 = this.game.religion.transcendenceTier + 1;
    return (
      <>
        <WButtonLabel text={$I("religion.adoreBtn.label")} />
        {this.game.religion.getRU("transcendence")?.on ? (
          <div>[×{ttPlus1 * ttPlus1}]</div>
        ) : null}
      </>
    );
  }

  getDescription(_model: ButtonModel): string {
    return $I("religion.adoreBtn.desc");
  }

  clickHandler(_model: ButtonModel, _event: Event): void {
    this.game.religion.resetFaith(1.01, true);
  }

  updateVisible(model: ButtonModel): void {
    model.visible = Boolean(this.game.religion.getRU("apocripha")?.on);
  }

  getLinks(
    model: ButtonModel,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    return super.getLinks(model);
  }
}
