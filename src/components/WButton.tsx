import clsx from "clsx";
import * as React from "react";

import WTooltipContent from "./WTooltipContent";

interface WButtonProps<O extends ButtonOptions> {
  model: ButtonModel<O>;
  onAction: (event: MouseEvent | KeyboardEvent) => void;
  tooltip?: () => TooltipPayload;
  /** Flat links render inline; nested arrays render as hover link lists. */
  links?: Array<ButtonLinkModel | ButtonLinkModel[]>;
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

  const activate = (event: MouseEvent | KeyboardEvent) => {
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
        {(links ?? []).map((entry, i) =>
          Array.isArray(entry) ? (
            <WDropdownLink key={i} links={entry} />
          ) : entry.visible !== false ? (
            <WButtonLink key={i} link={entry} animate={animate} />
          ) : null,
        )}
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
  const domNodeRef = React.useRef<HTMLAnchorElement>(null);
  return (
    <a
      ref={domNodeRef}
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
      {link.tooltipPayload && (
        <WTooltipContent target={domNodeRef} left={300}>
          {link.tooltipPayload}
        </WTooltipContent>
      )}
    </a>
  );
};

interface WDropdownLinkProps {
  links: ButtonLinkModel[];
}

const WDropdownLink: React.FC<WDropdownLinkProps> = ({ links }) => {
  const rootRef = React.useRef<HTMLAnchorElement>(null);
  const [open, setOpen] = React.useState(false);
  const [left, setLeft] = React.useState<number>();

  React.useEffect(() => {
    if (rootRef.current) {
      setLeft(rootRef.current.offsetLeft);
    }
  });

  if (!links.length) {
    return null;
  }

  const onLinkClick = (link: ButtonLinkModel) => (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (game.isReadOnly()) {
      return;
    }
    link.handler(event.nativeEvent);
  };

  return (
    <div
      style={{ float: "right" }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <a
        ref={rootRef}
        href="#"
        className={clsx(links[0].id && links[0].id + "Link", links[0].cssClass)}
        style={{ display: "block", float: "right" }}
        title={links[0].tooltip ?? links[0].title}
        onClick={onLinkClick(links[0])}
      >
        {links[0].title}
      </a>
      <div
        className="linkContent"
        style={{
          display: open ? "block" : "none",
          position: "absolute",
          float: "right",
          marginTop: "35px",
          zIndex: 100,
          ...(left !== undefined && { left }),
        }}
      >
        {links.slice(1).map((link, i) => (
          <a
            key={i}
            href="#"
            className="dropdown-link"
            style={{ display: "block" }}
            title={link.tooltip ?? link.title}
            onClick={onLinkClick(link)}
          >
            {link.title}
          </a>
        ))}
      </div>
    </div>
  );
};

interface TogglableButtonController {
  off(model: BuildingBtnModel, amt?: number): void;
  on(model: BuildingBtnModel, amt?: number): void;
  offAll(model: BuildingBtnModel): void;
  onAll(model: BuildingBtnModel): void;
}

function buildTogglableLinkLists(
  model: BuildingBtnModel,
  controller: TogglableButtonController,
  forceUpdate: () => void,
): Array<ButtonLinkModel | ButtonLinkModel[]> {
  if (!model.togglable) {
    return [];
  }
  const meta = model.metadata;
  const act =
    (action: () => void) =>
    (_event: Event): void => {
      action();
      forceUpdate();
    };
  return [
    [
      { id: "off1", title: "-", handler: act(() => controller.off(model)) },
      {
        id: "off25",
        title: "-25",
        handler: act(() => controller.off(model, 25)),
      },
      {
        id: "offAll",
        title: "-" + $I("btn.all.minor"),
        handler: act(() => controller.offAll(model)),
      },
    ],
    [
      {
        id: "add1",
        title: "+",
        cssClass: meta.on < meta.val ? "enabled" : undefined,
        handler: act(() => controller.on(model)),
      },
      {
        id: "add25",
        title: "+25",
        handler: act(() => controller.on(model, 25)),
      },
      {
        id: "add",
        title: "+" + $I("btn.all.minor"),
        handler: act(() => controller.onAll(model)),
      },
    ],
  ];
}

function withFeedback(
  link: ButtonLinkModel,
  forceUpdate: () => void,
): ButtonLinkModel {
  return {
    ...link,
    handler: (event) => {
      link.handler(event);
      forceUpdate();
    },
  };
}

window.WButton = WButton;

export { buildTogglableLinkLists, withFeedback };
export default WButton;
