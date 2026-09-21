import clsx from "clsx";
import * as React from "react";

import { useContextForceUpdate } from "./ForceUpdateContext";
import { buildTogglableLinkLists } from "./WButton";
import WButton from "./WButton";

const WReligionStackableButton: React.FC<{
  controller:
    | com.nuclearunicorn.game.ui.ReligionBtnController
    | com.nuclearunicorn.game.ui.ZigguratBtnController
    | classes.ui.TranscendenceBtnController
    | com.nuclearunicorn.game.ui.PactsBtnController;
  options: ButtonOptions;
}> = ({ controller, options }) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel(options);

  const links: Array<ButtonLinkModel | ButtonLinkModel[]> = [];
  if (model.hasSellLink) {
    links.push({
      title: $I("btn.sell.minor"),
      handler: (event) => {
        controller.sell(event, model);
        forceUpdate();
      },
      tooltipPayload: () => ButtonModernHelper.getSellTooltip(game, model),
    });
  }
  links.push(...buildTogglableLinkLists(model, controller, forceUpdate));

  return (
    <WButton
      model={model}
      className={clsx(
        model.hasSellLink && "hasSellLink",
        model.togglable && model.metadata.on > 0 && "bldEnabled",
      )}
      onAction={(event) => {
        controller.buyItem(model, event);
        forceUpdate();
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
      links={links}
    />
  );
};

export default WReligionStackableButton;
