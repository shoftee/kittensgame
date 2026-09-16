import clsx from "clsx";
import * as React from "react";

import WTooltipContent from "./WTooltipContent";

interface WButtonProps {
  options: ButtonOptions;
  controller: com.nuclearunicorn.game.ui.ButtonController;
  forceUpdate: () => void;
  /**
   * In-button links (the classic renderLinks contract): link models derived
   * from the fetched model, rendered floated right of the title. Clicks run
   * the link's handler through the same animate/guard flow as the button.
   */
  links?: (model: ButtonModel<ButtonOptions>) => ButtonLinkModel[];
}

const WButton: React.FC<WButtonProps> = ({
  options,
  controller,
  forceUpdate,
  links,
}) => {
  const domNodeRef = React.useRef<HTMLDivElement>(null);
  const model = controller.fetchModel(options);

  const animate = () => {
    if (!domNodeRef.current) {
      return;
    }
    const btnNode = jQuery(domNodeRef.current);
    btnNode.animate({ opacity: 0.5 }, 70, () => {
      btnNode.animate({ opacity: 1.0 }, 70);
    });
  };

  const onClick = (event: Event) => {
    if (game.isReadOnly()) {
      return;
    }
    animate();
    const result = controller.buyItem(model, event);
    if (result.itemBought) {
      forceUpdate();
    }
  };

  return (
    <div
      ref={domNodeRef}
      tabIndex={0}
      aria-description={model.description}
      className={clsx(
        "btn",
        "nosel",
        "modern",
        !model.enabled && "disabled",
        model.resourceIsLimited && "limited",
      )}
      style={{
        position: "relative",
        display: model.visible ? "block" : "none",
        ...(model.twoRow && { margin: "0 auto" }),
      }}
      onClick={(event) => onClick(event.nativeEvent)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          onClick(event.nativeEvent);
        }
      }}
    >
      <div className="btnContent" title="">
        <span
          className="btnTitle"
          dangerouslySetInnerHTML={{ __html: model.name }}
        />
        {(links?.(model) ?? [])
          .filter((link) => link.visible !== false)
          .map((link, i) => (
            <a
              key={i}
              href="#"
              className={clsx(link.title.length > 4 && "small", link.cssClass)}
              style={{
                paddingLeft: "2px",
                float: "right",
                cursor: "pointer",
              }}
              title={link.tooltip}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                if (game.isReadOnly()) {
                  return;
                }
                animate();
                link.handler(event.nativeEvent);
                forceUpdate();
              }}
            >
              {link.title}
            </a>
          ))}
      </div>
      <WTooltipContent target={domNodeRef} left={300}>
        {() => ButtonModernHelper.getTooltipHTML(controller, model)}
      </WTooltipContent>
    </div>
  );
};

declare global {
  interface Window {
    WButton: typeof WButton;
  }
}

window.WButton = WButton;

export default WButton;
