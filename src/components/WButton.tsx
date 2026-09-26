import clsx from "clsx";
import * as React from "react";

import WTooltipContent from "./WTooltipContent";

interface WButtonProps<O extends ButtonOptions> {
  model: ButtonModel<O>;
  onAction: (event: MouseEvent | KeyboardEvent) => void;
  tooltip?: () => TooltipPayload;
  /** Flat segments render inline; nested arrays render as hover segment lists. */
  segments?: Array<ButtonSegmentModel | ButtonSegmentModel[]>;
  className?: string;
}

const WButton = <O extends ButtonOptions = ButtonOptions>({
  model,
  onAction,
  tooltip,
  segments,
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
        model.twoRow && "twoRow",
        clicked && "clicked",
        className,
      )}
      style={{
        position: "relative",
        display: model.visible ? "block" : "none",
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
        {(segments ?? []).map((entry, i) =>
          Array.isArray(entry) ? (
            <WDropdownSegment key={i} segments={entry} />
          ) : entry.visible !== false ? (
            <WButtonSegment key={i} segment={entry} animate={animate} />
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

interface WButtonSegmentProps {
  segment: ButtonSegmentModel;
  animate: () => void;
}

const WButtonSegment: React.FC<WButtonSegmentProps> = ({
  segment,
  animate,
}) => {
  const domNodeRef = React.useRef<HTMLAnchorElement>(null);
  return (
    <a
      ref={domNodeRef}
      href="#"
      className={clsx(segment.title.length > 4 && "small", segment.cssClass)}
      style={{
        paddingLeft: "2px",
        float: "right",
        cursor: "pointer",
      }}
      title={segment.tooltip}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (game.isReadOnly()) {
          return;
        }
        animate();
        segment.handler(event.nativeEvent);
      }}
    >
      {segment.title}
      {segment.tooltipPayload && (
        <WTooltipContent target={domNodeRef} left={300}>
          {segment.tooltipPayload}
        </WTooltipContent>
      )}
    </a>
  );
};

interface WDropdownSegmentProps {
  segments: ButtonSegmentModel[];
}

const WDropdownSegment: React.FC<WDropdownSegmentProps> = ({ segments }) => {
  const rootRef = React.useRef<HTMLAnchorElement>(null);
  const [open, setOpen] = React.useState(false);
  const [left, setLeft] = React.useState<number>();

  React.useEffect(() => {
    if (rootRef.current) {
      setLeft(rootRef.current.offsetLeft);
    }
  });

  if (!segments.length) {
    return null;
  }

  const onSegmentClick =
    (segment: ButtonSegmentModel) => (event: React.MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
      if (game.isReadOnly()) {
        return;
      }
      segment.handler(event.nativeEvent);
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
        className={clsx(
          segments[0].id && segments[0].id + "Link",
          segments[0].cssClass,
        )}
        style={{ display: "block", float: "right" }}
        title={segments[0].tooltip ?? segments[0].title}
        onClick={onSegmentClick(segments[0])}
      >
        {segments[0].title}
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
        {segments.slice(1).map((segment, i) => (
          <a
            key={i}
            href="#"
            className="dropdown-link"
            style={{ display: "block" }}
            title={segment.tooltip ?? segment.title}
            onClick={onSegmentClick(segment)}
          >
            {segment.title}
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

function buildTogglableSegmentLists(
  model: BuildingBtnModel,
  controller: TogglableButtonController,
): ButtonSegmentModel[][] {
  if (!model.togglable) {
    return [];
  }
  const meta = model.metadata;
  return [
    [
      { id: "off1", title: "-", handler: () => controller.off(model) },
      {
        id: "off25",
        title: "-25",
        handler: () => controller.off(model, 25),
      },
      {
        id: "offAll",
        title: "-" + $I("btn.all.minor"),
        handler: () => controller.offAll(model),
      },
    ],
    [
      {
        id: "add1",
        title: "+",
        cssClass: meta.on < meta.val ? "enabled" : undefined,
        handler: () => controller.on(model),
      },
      {
        id: "add25",
        title: "+25",
        handler: () => controller.on(model, 25),
      },
      {
        id: "add",
        title: "+" + $I("btn.all.minor"),
        handler: () => controller.onAll(model),
      },
    ],
  ];
}

function withFeedbackAll(
  segments: Array<ButtonSegmentModel | ButtonSegmentModel[]>,
  forceUpdate: () => void,
): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
  function withFeedback(segment: ButtonSegmentModel): ButtonSegmentModel {
    return {
      ...segment,
      handler: (event) => {
        segment.handler(event);
        forceUpdate();
      },
    };
  }

  return segments.map((entry) =>
    Array.isArray(entry)
      ? entry.map((segment) => withFeedback(segment))
      : withFeedback(entry),
  );
}

window.WButton = WButton;

export { buildTogglableSegmentLists, withFeedbackAll };
export default WButton;
