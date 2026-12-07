import clsx from "clsx";
import * as React from "react";

interface WButtonProps {
  game: GamePage;
  options: ButtonOptions;
  controller: com.nuclearunicorn.game.ui.ButtonController;
  forceUpdate: () => void;
}

const WButton: React.FC<WButtonProps> = ({
  game,
  options,
  controller,
  forceUpdate,
}) => {
  const domNodeRef = React.useRef<HTMLDivElement>(null);
  const model = controller.fetchModel(options);

  React.useEffect(() => {
    if (!domNodeRef.current) {
      return;
    }
    UIUtils.attachTooltip(game, domNodeRef.current, 0, 300, () =>
      ButtonModernHelper.getTooltipHTML(controller, model),
    );
  }, []);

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
      </div>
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
