import clsx from "clsx";
import * as React from "react";

import WTooltipContent from "./WTooltipContent";

interface WQueueItemProps {
  game: GamePage;
  item: QueueItem;
  index: number;
  isLast: boolean;
  queueManager: QueueManager;
}

// One entry in the queue: its label/type/value, plus buttons to remove,
// move up/down, or clear its count. Attaches the shared hover tooltip from
// the item's model.
const WQueueItem: React.FC<WQueueItemProps> = ({
  game,
  item,
  index,
  isLast,
  queueManager,
}) => {
  const labelRef = React.useRef<HTMLSpanElement>(null);

  const isStorageLimited = () => {
    const model = game.time.queue.getQueueElementModel(item);
    if (!model) {
      return true;
    }
    return game.resPool.isStorageLimited(model.prices);
  };

  const resourceIsLimited =
    game.opts.highlightUnavailable && isStorageLimited();

  const buttons = [
    <a
      key="removeOne"
      href="#"
      onClick={(e) => {
        e.preventDefault();
        queueManager.remove(index, 1);
      }}
    >
      [-]
    </a>,
  ];
  if (item.value) {
    buttons.push(
      <a
        key="removeAll"
        href="#"
        onClick={(e) => {
          e.preventDefault();
          queueManager.remove(index, item.value);
        }}
      >
        [x]
      </a>,
    );
  }
  if (!isLast) {
    buttons.push(
      <a
        key="pushBack"
        href="#"
        onClick={(e) => {
          e.preventDefault();
          queueManager.pushBack(index);
        }}
      >
        [↓]
      </a>,
    );
  }
  if (index > 0) {
    buttons.push(
      <a
        key="pushFront"
        href="#"
        onClick={(e) => {
          e.preventDefault();
          queueManager.pushFront(index);
        }}
      >
        [↑]
      </a>,
    );
  }

  return (
    <div className={clsx(resourceIsLimited && "limited")}>
      {game.devMode ? "[" + item.type + "] - " : ""}
      <span ref={labelRef} className="queue-label">
        {item.label}
      </span>
      {item.value ? " " + item.value : ""}
      {buttons}
      <WTooltipContent target={labelRef} left={200}>
        {() => {
          if (isEmbassyItem(item)) {
            const resolved =
              game.time.queue.getQueueElementControllerAndModel(item);
            return resolved
              ? EmbassyButtonHelper.getTooltipHTML(
                  resolved.controller,
                  resolved.model,
                )
              : "";
          }
          const resolved =
            game.time.queue.getQueueElementControllerAndModel(item);
          return resolved
            ? ButtonModernHelper.getTooltipHTML(
                resolved.controller,
                resolved.model,
              )
            : "";
        }}
      </WTooltipContent>
    </div>
  );
};

interface WQueueProps {
  game: GamePage;
}

const WQueue: React.FC<WQueueProps> = ({ game }) => {
  const [typeId, setTypeId] = React.useState("buildings");
  const [itemIndex, setItemIndex] = React.useState<number | null>(null);
  const [, forceUpdate] = React.useReducer((x) => x + 1, 0);

  React.useEffect(() => {
    const handle = subscribe("ui/update", () => forceUpdate());
    return () => {
      unsubscribe(handle);
    };
  }, []);

  const typeIdState = typeId;
  const options = game.time.queue.getQueueOptions(typeIdState);

  const queueLength = game.time.queue.queueLength();
  const queueCap = game.time.queue.cap;

  const typeOptions = [];
  const queueSources = game.time.queue.queueSourcesArr;
  for (const source of queueSources) {
    typeOptions.push(
      <option key={source.name} value={source.name}>
        {source.label}
      </option>,
    );
  }

  const itemOptions = [];
  for (let i = 0; i < options.length; i++) {
    itemOptions.push(
      <option key={i} value={i} data-label={options[i].label}>
        {options[i].label}
      </option>,
    );
  }
  if (!options.length) {
    itemOptions.push(<option key="empty">-</option>);
  }

  const setAlphabeticalSort = (e: React.ChangeEvent<HTMLInputElement>) => {
    game.time.queue.setAlphabeticalSort(e.target.checked);
    forceUpdate();
  };

  const queueItems: React.ReactNode[] = [];
  const queueItemsList = game.time.queue.queueItems;
  for (let i = 0; i < queueItemsList.length; i++) {
    const item = queueItemsList[i];
    if (!item) {
      queueItems.push(<div key={i}>{"<unknown>"}</div>);
      continue;
    }
    queueItems.push(
      <WQueueItem
        key={i}
        game={game}
        item={item}
        index={i}
        isLast={i === queueItemsList.length - 1}
        queueManager={game.time.queue}
      />,
    );
  }

  const addToQueue = (e: React.MouseEvent) => {
    let indexToUse = itemIndex ?? 0;
    if (indexToUse >= options.length) {
      indexToUse = 0;
    }
    if (indexToUse < options.length) {
      game.time.queue.addToQueue(
        options[indexToUse].name,
        typeIdState,
        options[indexToUse].label,
        e,
      );
    }
    forceUpdate();
  };

  return (
    <div className="queue-container">
      <select
        value={typeIdState}
        onChange={(e) => {
          const t = e.target.value;
          const opts = game.time.queue.getQueueOptions(t);
          setTypeId(t);
          setItemIndex(opts.length ? 0 : null);
        }}
      >
        {typeOptions}
      </select>
      <select
        value={itemIndex ?? ""}
        onChange={(e) => setItemIndex(Number(e.target.value))}
      >
        {itemOptions}
      </select>
      <button onClick={addToQueue}>Add to queue</button>

      <div className="alphabetical-toggle">
        <input
          type="checkbox"
          checked={game.time.queue.alphabeticalSort}
          onChange={setAlphabeticalSort}
          style={{ display: "inline-block" }}
        />
        {$I("queue.alphabeticalToggle")}
      </div>

      <div
        className={clsx(queueLength >= queueCap && "limited")}
        style={{ marginLeft: "30px" }}
      >
        <span>{$I("queue.length.indicator", [queueLength, queueCap])}</span>
      </div>

      <div>{queueItems}</div>
    </div>
  );
};

declare global {
  interface Window {
    WQueue: React.FC<WQueueProps>;
  }
}

function isEmbassyItem(
  item: QueueItem,
): item is QueueItem & { type: "embassies" } {
  return item.type === "embassies";
}

window.WQueue = WQueue;

export default WQueue;
