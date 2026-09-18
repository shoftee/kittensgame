import clsx from "clsx";
import * as React from "react";

import WTooltipContent from "./WTooltipContent";

interface WButtonProps<O extends ButtonOptions> {
  model: ButtonModel<O>;
  onAction: (event: Event) => void;
  tooltip?: () => TooltipPayload;
  links?: ButtonLinkModel[];
  className?: string;
}

const WButton = <O extends ButtonOptions = ButtonOptions>({
  model,
  onAction,
  tooltip,
  links,
  className,
}: WButtonProps<O>) => {
  const domNodeRef = React.useRef<HTMLDivElement>(null);
  const [clicked, setClicked] = React.useState(false);

  const animate = () => {
    setClicked(true);
  };

  const onAnimateEnd = () => {
    setClicked(false);
  };

  const activate = (event: Event) => {
    if (game.isReadOnly() || !model.enabled) {
      return;
    }
    animate();
    onAction(event);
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
        clicked && "clicked",
        className,
      )}
      style={{
        position: "relative",
        display: model.visible ? "block" : "none",
        ...(model.twoRow && { margin: "0 auto" }),
      }}
      onAnimationEnd={onAnimateEnd}
      onClick={(event) => activate(event.nativeEvent)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          activate(event.nativeEvent);
        }
      }}
      onMouseEnter={() => {
        if (model.hasResourceHover && domNodeRef.current) {
          game.setSelectedObject(model, domNodeRef.current);
        }
      }}
      onMouseLeave={() => {
        if (model.hasResourceHover) {
          game.clearSelectedObject();
        }
      }}
    >
      <div className="btnContent" title="">
        <span
          className="btnTitle"
          dangerouslySetInnerHTML={{ __html: model.name }}
        />
        {(links ?? [])
          .filter((link) => link.visible !== false)
          .map((link, i) => (
            <WButtonLink key={i} link={link} animate={animate} />
          ))}
      </div>
      {tooltip && (
        <WTooltipContent target={domNodeRef} left={300}>
          {() => tooltip()}
        </WTooltipContent>
      )}
    </div>
  );
};

declare global {
  interface Window {
    WButton: typeof WButton;
  }
}

interface WButtonLinkProps {
  link: ButtonLinkModel;
  animate: () => void;
}

const WButtonLink: React.FC<WButtonLinkProps> = ({ link, animate }) => {
  return (
    <a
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
      }}
    >
      {link.title}
    </a>
  );
};

window.WButton = WButton;

export default WButton;
